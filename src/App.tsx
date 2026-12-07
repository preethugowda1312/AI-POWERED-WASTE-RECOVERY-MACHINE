import { useCallback, useEffect, useMemo, useState } from 'react';
import { preloadOnnxModels } from './ai/onnxEngine';
import { AboutSection } from './components/AboutSection';
import { AnalyticsSection } from './components/AnalyticsSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { HistorySection } from './components/HistorySection';
import { LiveDetectionSection } from './components/LiveDetectionSection';
import { Navbar } from './components/Navbar';
import { SmartBinsSection } from './components/SmartBinsSection';
import { ToastContainer } from './components/ToastContainer';
import {
  clearAllDetectionHistory,
  deleteDetectionRecord,
  getSavedTheme,
  loadDetectionHistory,
  saveDetectionRecord,
  saveThemePreference,
  syncRecordToBackend,
} from './services/storageService';
import type {
  AIEngineId,
  ClassificationResult,
  DetectionRecord,
  ToastItem,
} from './types/waste';
import { computeAnalyticsSummary } from './utils/analytics';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';
const DEFAULT_TM_URL =
  (import.meta.env.VITE_TEACHABLE_MACHINE_URL as string | undefined) ?? '';
const DEFAULT_ENGINE =
  ((import.meta.env.VITE_DEFAULT_AI_ENGINE as AIEngineId | undefined) ?? 'hybrid');

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getSavedTheme());
  const [selectedEngine, setSelectedEngine] = useState<AIEngineId>(DEFAULT_ENGINE);
  const [modelLoading, setModelLoading] = useState(true);
  const [modelReady, setModelReady] = useState(false);

  const [records, setRecords] = useState<DetectionRecord[]>([]);
  const [latestResult, setLatestResult] = useState<ClassificationResult | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [confirmClearModal, setConfirmClearModal] = useState<'history' | 'analytics' | null>(
    null
  );

  const notify = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync theme to document root
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  // Load persisted history & warm up ONNX models
  useEffect(() => {
    let mounted = true;
    loadDetectionHistory().then((loaded) => {
      if (mounted) setRecords(loaded);
    });

    preloadOnnxModels(['wastewise', 'iany'])
      .then(() => {
        if (mounted) {
          setModelReady(true);
          setModelLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setModelLoading(false);
          notify({
            type: 'error',
            title: 'ONNX Model Warmup Failed',
            message:
              err instanceof Error
                ? err.message
                : 'Check network or /models/*.onnx assets.',
          });
        }
      });

    return () => {
      mounted = false;
    };
  }, [notify]);

  // Scroll-spy for active navbar link
  useEffect(() => {
    const sectionIds = [
      'dashboard',
      'live-detection',
      'analytics',
      'waste-history',
      'about-project',
    ];
    const onScroll = () => {
      const scrollY = window.scrollY + 140;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollY) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape key closes confirmation modal
  useEffect(() => {
    if (!confirmClearModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmClearModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmClearModal]);

  const handleClassificationComplete = useCallback(
    (result: ClassificationResult, recordHistory: boolean) => {
      setLatestResult(result);

      if (!recordHistory || result.category === 'UNCERTAIN' || result.bin === 'UNCERTAIN') {
        return;
      }

      setRecords((prev) => {
        const nextSerial =
          prev.length > 0 ? Math.max(...prev.map((r) => r.serialNumber)) + 1 : 1;

        const record: DetectionRecord = {
          id: result.id,
          serialNumber: nextSerial,
          objectName: result.objectName,
          rawLabel: result.rawLabel,
          category: result.category as Exclude<ClassificationResult['category'], 'UNCERTAIN'>,
          categoryLabel: result.categoryLabel,
          bin: result.bin as Exclude<ClassificationResult['bin'], 'UNCERTAIN'>,
          binLabel: result.binLabel,
          confidence: result.confidence,
          confidenceTier: result.confidenceTier,
          timestamp: result.timestamp,
          source: result.source,
          engineUsed: result.engineUsed,
          isDemoMode: result.isDemoMode,
          disposalInstruction: result.disposalInstruction,
          thumbnailDataUrl: result.imageDataUrl,
        };

        void saveDetectionRecord(record);
        if (API_BASE_URL) {
          void syncRecordToBackend(API_BASE_URL, record);
        }
        return [record, ...prev];
      });
    },
    []
  );

  const handleDeleteRecord = useCallback(
    async (id: string) => {
      await deleteDetectionRecord(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
      notify({
        type: 'info',
        title: 'Record Removed',
        message: 'Detection entry deleted from local storage.',
      });
    },
    [notify]
  );

  const handleConfirmClearAll = async () => {
    const mode = confirmClearModal;
    setConfirmClearModal(null);
    await clearAllDetectionHistory();
    setRecords([]);
    setLatestResult(null);
    if (API_BASE_URL) {
      fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/history`, { method: 'DELETE' }).catch(
        () => {}
      );
    }
    notify({
      type: 'info',
      title: mode === 'analytics' ? 'Analytics Reset' : 'History Cleared',
      message: 'All stored detection logs and chart counters have been cleared.',
    });
  };

  const summary = useMemo(() => computeAnalyticsSummary(records), [records]);

  const scrollToLiveDetection = () => {
    document.getElementById('live-detection')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7] text-slate-900 transition-colors dark:bg-[#07110D] dark:text-slate-100">
      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        modelReady={modelReady}
        modelLoading={modelLoading}
        activeSection={activeSection}
      />

      <main>
        <HeroSection summary={summary} onStartDetection={scrollToLiveDetection} />

        <LiveDetectionSection
          selectedEngine={selectedEngine}
          onSelectEngine={setSelectedEngine}
          apiBaseUrl={API_BASE_URL}
          defaultTmUrl={DEFAULT_TM_URL}
          onClassificationComplete={handleClassificationComplete}
          onNotify={notify}
          latestResult={latestResult}
        />

        <SmartBinsSection latestResult={latestResult} summary={summary} />

        <AnalyticsSection
          summary={summary}
          records={records}
          onResetAnalytics={() => setConfirmClearModal('analytics')}
        />

        <HistorySection
          records={records}
          onDeleteRecord={(id) => void handleDeleteRecord(id)}
          onClearHistory={() => setConfirmClearModal('history')}
        />

        <AboutSection />
      </main>

      <Footer />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Confirmation Modal */}
      {confirmClearModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0D1B16]">
            <h3
              id="confirm-modal-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              {confirmClearModal === 'analytics'
                ? 'Reset All Analytics & Logs?'
                : 'Clear Detection History?'}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              This will permanently remove all {records.length} recorded detection entries from your local IndexedDB storage and reset dashboard counters to zero.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmClearModal(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmClearAll()}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
              >
                Confirm Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
