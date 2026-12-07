import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Camera,
  CameraOff,
  Check,
  Cpu,
  FlaskConical,
  ImagePlus,
  Loader2,
  RefreshCw,
  Scan,
  Sparkles,
  Upload,
  Video,
} from 'lucide-react';
import {
  DEMO_TEST_SAMPLES,
  ENGINE_METADATA,
  classifyFrame,
  runDemoSampleClassification,
  type DemoSampleDefinition,
} from '../ai/classifierPipeline';
import { loadImageElement } from '../ai/preprocessing';
import {
  loadTeachableMachineModel,
  type TeachableMachineModel,
} from '../ai/teachableMachineEngine';
import { resolveWasteEntry } from '../config/wasteMapping';
import { useCamera } from '../hooks/useCamera';
import type { AIEngineId, ClassificationResult, ToastItem } from '../types/waste';
import { ClassificationResultCard } from './ClassificationResultCard';

interface LiveDetectionSectionProps {
  selectedEngine: AIEngineId;
  onSelectEngine: (engine: AIEngineId) => void;
  apiBaseUrl: string;
  defaultTmUrl: string;
  onClassificationComplete: (result: ClassificationResult, recordHistory: boolean) => void;
  onNotify: (toast: Omit<ToastItem, 'id'>) => void;
  latestResult: ClassificationResult | null;
}

export function LiveDetectionSection({
  selectedEngine,
  onSelectEngine,
  apiBaseUrl,
  defaultTmUrl,
  onClassificationComplete,
  onNotify,
  latestResult,
}: LiveDetectionSectionProps) {
  const {
    videoRef,
    status: cameraStatus,
    errorMessage: cameraError,
    devices,
    selectedDeviceId,
    startCamera,
    stopCamera,
    switchCamera,
  } = useCamera();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const inferBusyRef = useRef(false);
  const lastAutoLogRef = useRef<{ label: string; time: number }>({ label: '', time: 0 });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [realtimeEnabled, setRealtimeEnabled] = useState(false);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Custom Teachable Machine state
  const [tmUrlInput, setTmUrlInput] = useState(defaultTmUrl);
  const [tmModel, setTmModel] = useState<TeachableMachineModel | null>(null);
  const [tmLoading, setTmLoading] = useState(false);
  const [tmError, setTmError] = useState<string | null>(null);

  const [showDemoPanel, setShowDemoPanel] = useState(false);

  const handleStartCamera = useCallback(async () => {
    setUploadedPreviewUrl(null);
    const ok = await startCamera();
    if (ok) {
      onNotify({
        type: 'success',
        title: 'Camera Connected',
        message: 'Live webcam feed active. Present a waste item or enable Real-Time Detection.',
      });
    } else {
      setRealtimeEnabled(false);
      onNotify({
        type: 'error',
        title: 'Camera Unavailable',
        message: 'Unable to access webcam. Check permissions or use Image Upload.',
      });
    }
  }, [onNotify, startCamera]);

  const handleStopCamera = useCallback(() => {
    setRealtimeEnabled(false);
    stopCamera();
    onNotify({
      type: 'info',
      title: 'Camera Stopped',
      message: 'Media stream closed cleanly.',
    });
  }, [onNotify, stopCamera]);

  const runVideoInference = useCallback(
    async (mode: 'camera_capture' | 'realtime_stream') => {
      if (inferBusyRef.current) return;
      const videoEl = videoRef.current;
      if (!videoEl || cameraStatus !== 'active' || videoEl.readyState < 2) {
        if (mode === 'camera_capture') {
          onNotify({
            type: 'warning',
            title: 'Camera Not Ready',
            message: 'Start the camera and wait for video frames before capturing.',
          });
        }
        return;
      }

      inferBusyRef.current = true;
      setIsAnalyzing(true);
      try {
        const engineToUse = selectedEngine === 'demo' ? 'hybrid' : selectedEngine;
        const result = await classifyFrame({
          element: videoEl,
          engine: engineToUse,
          source: mode,
          teachableMachine: tmModel,
          apiBaseUrl,
        });

        let shouldRecord = result.category !== 'UNCERTAIN';
        if (mode === 'realtime_stream' && shouldRecord) {
          const now = Date.now();
          const sameAsLast = lastAutoLogRef.current.label === result.rawLabel;
          const elapsed = now - lastAutoLogRef.current.time;
          if (sameAsLast && elapsed < 4500) {
            shouldRecord = false;
          } else {
            lastAutoLogRef.current = { label: result.rawLabel, time: now };
          }
        }

        onClassificationComplete(result, shouldRecord);

        if (mode === 'camera_capture') {
          if (result.category === 'UNCERTAIN') {
            onNotify({
              type: 'warning',
              title: 'Low Confidence (< 60%)',
              message: 'Unable to confidently identify this waste. Please try again.',
            });
          } else {
            onNotify({
              type: 'success',
              title: `Identified: ${result.objectName}`,
              message: `${result.categoryLabel} → ${result.binLabel} (${result.confidence.toFixed(1)}%)`,
            });
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Inference failed.';
        if (mode === 'realtime_stream') {
          setRealtimeEnabled(false);
        }
        onNotify({
          type: 'error',
          title: 'AI Inference Error',
          message: msg,
        });
      } finally {
        inferBusyRef.current = false;
        setIsAnalyzing(false);
      }
    },
    [
      apiBaseUrl,
      cameraStatus,
      onClassificationComplete,
      onNotify,
      selectedEngine,
      tmModel,
      videoRef,
    ]
  );

  // Real-time detection loop
  useEffect(() => {
    if (!realtimeEnabled || cameraStatus !== 'active') return;

    void runVideoInference('realtime_stream');
    const timer = window.setInterval(() => {
      void runVideoInference('realtime_stream');
    }, 1500);

    return () => {
      window.clearInterval(timer);
    };
  }, [realtimeEnabled, cameraStatus, runVideoInference]);

  const handleImageFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) {
        onNotify({
          type: 'error',
          title: 'Unsupported File',
          message: 'Please select a valid image file (PNG, JPG, WEBP).',
        });
        return;
      }

      if (realtimeEnabled) {
        setRealtimeEnabled(false);
      }

      const objectUrl = URL.createObjectURL(file);
      setUploadedPreviewUrl(objectUrl);
      setIsAnalyzing(true);

      try {
        const img = await loadImageElement(objectUrl);
        const engineToUse = selectedEngine === 'demo' ? 'hybrid' : selectedEngine;
        const result = await classifyFrame({
          element: img,
          engine: engineToUse,
          source: 'image_upload',
          teachableMachine: tmModel,
          apiBaseUrl,
        });

        onClassificationComplete(result, result.category !== 'UNCERTAIN');

        if (result.category === 'UNCERTAIN') {
          onNotify({
            type: 'warning',
            title: 'Uncertain Classification (< 60%)',
            message: 'Unable to confidently identify this waste. Please try another photo.',
          });
        } else {
          onNotify({
            type: 'success',
            title: `Classified: ${result.objectName}`,
            message: `${result.categoryLabel} → ${result.binLabel} (${result.confidence.toFixed(1)}%)`,
          });
        }
      } catch (err) {
        onNotify({
          type: 'error',
          title: 'Image Classification Failed',
          message: err instanceof Error ? err.message : 'Unable to process uploaded image.',
        });
      } finally {
        setIsAnalyzing(false);
      }
    },
    [
      apiBaseUrl,
      onClassificationComplete,
      onNotify,
      realtimeEnabled,
      selectedEngine,
      tmModel,
    ]
  );

  const handleLoadTeachableMachine = async () => {
    setTmLoading(true);
    setTmError(null);
    try {
      const loaded = await loadTeachableMachineModel(tmUrlInput);
      setTmModel(loaded);
      onSelectEngine('teachable_machine');
      onNotify({
        type: 'success',
        title: 'Teachable Machine Model Loaded',
        message: `Validated ${loaded.labels.length} class labels (${loaded.labels.join(', ')}).`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load Teachable Machine model.';
      setTmError(msg);
      onNotify({
        type: 'error',
        title: 'Model Load Failed',
        message: msg,
      });
    } finally {
      setTmLoading(false);
    }
  };

  const handleRunDemoSample = (sample: DemoSampleDefinition) => {
    setUploadedPreviewUrl(sample.svgPreview);
    const result = runDemoSampleClassification(sample);
    onClassificationComplete(result, result.category !== 'UNCERTAIN');
    onNotify({
      type: result.category === 'UNCERTAIN' ? 'warning' : 'info',
      title: `Demo Test: ${sample.title}`,
      message: `${result.categoryLabel} · ${result.confidence.toFixed(1)}% (Demo Mode)`,
    });
  };

  const statusBadge = {
    active: { label: 'LIVE CAMERA', dot: 'bg-emerald-500 animate-pulse', text: 'text-emerald-700 dark:text-emerald-300' },
    requesting: { label: 'REQUESTING ACCESS', dot: 'bg-amber-500 animate-pulse', text: 'text-amber-700 dark:text-amber-300' },
    denied: { label: 'PERMISSION DENIED', dot: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-300' },
    unavailable: { label: 'CAMERA UNAVAILABLE', dot: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-300' },
    error: { label: 'CAMERA ERROR', dot: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-300' },
    idle: { label: 'CAMERA STANDBY', dot: 'bg-slate-400', text: 'text-slate-600 dark:text-slate-300' },
  }[cameraStatus];

  return (
    <section id="live-detection" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Computer Vision Segregation Unit
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Live Waste Detection &amp; Classification
          </h2>
        </div>

        {/* AI Engine Quick Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="ai-engine-select"
            className="text-xs font-semibold text-slate-600 dark:text-slate-400"
          >
            AI Model:
          </label>
          <select
            id="ai-engine-select"
            value={selectedEngine}
            onChange={(e) => {
              const val = e.target.value as AIEngineId;
              onSelectEngine(val);
              if (val === 'demo') setShowDemoPanel(true);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-white/15 dark:bg-[#0D1B16] dark:text-slate-100"
          >
            <option value="hybrid">Hybrid ONNX Ensemble (WasteWise + iAny)</option>
            <option value="wastewise">WasteWise YOLOv8n-cls (8-Class ONNX)</option>
            <option value="iany">iAny MobileNetV2 (7-Class ONNX)</option>
            <option value="teachable_machine">Custom Teachable Machine (TF.js URL)</option>
            {apiBaseUrl && <option value="backend_api">FastAPI Backend ONNX (/api/classify)</option>}
            <option value="demo">Demo / Test Sample Mode</option>
          </select>

          <button
            type="button"
            onClick={() => setShowDemoPanel((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <FlaskConical className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{showDemoPanel ? 'Hide Test Samples' : 'Test Samples'}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: LIVE CAMERA + CONTROLS */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-900/5 sm:p-5 dark:border-white/10 dark:bg-[#0D1B16]">
            {/* Camera Header Strip */}
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold dark:border-white/10 dark:bg-white/5">
                <span className={`h-2.5 w-2.5 rounded-full ${statusBadge.dot}`} />
                <span className={statusBadge.text}>{statusBadge.label}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {devices.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <Video className="h-3.5 w-3.5 text-slate-500" />
                    <select
                      aria-label="Select camera device"
                      value={selectedDeviceId}
                      onChange={(e) => void switchCamera(e.target.value)}
                      className="max-w-[180px] truncate rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                    >
                      {devices.map((d) => (
                        <option key={d.deviceId} value={d.deviceId}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {realtimeEnabled && cameraStatus === 'active' && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <Activity className="h-3.5 w-3.5 animate-pulse" />
                    AUTO-SCAN ON
                  </span>
                )}
              </div>
            </div>

            {/* Viewport */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) void handleImageFile(file);
              }}
              className={`relative aspect-video w-full overflow-hidden rounded-2xl border-2 bg-slate-950 transition ${
                isDragging
                  ? 'border-emerald-400 ring-4 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-white/10'
              }`}
            >
              {/* Live Video Feed */}
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className={`h-full w-full object-cover ${
                  cameraStatus === 'active' ? 'block' : 'hidden'
                }`}
              />

              {/* Uploaded Image Preview when camera is idle */}
              {cameraStatus !== 'active' && uploadedPreviewUrl && (
                <div className="relative h-full w-full">
                  <img
                    src={uploadedPreviewUrl}
                    alt="Uploaded waste preview"
                    className="h-full w-full object-contain bg-slate-950"
                  />
                  <button
                    type="button"
                    onClick={() => setUploadedPreviewUrl(null)}
                    className="absolute top-3 right-3 rounded-lg bg-black/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black"
                  >
                    Clear Preview
                  </button>
                </div>
              )}

              {/* Standby / Error Overlay when neither camera nor upload preview is active */}
              {cameraStatus !== 'active' && !uploadedPreviewUrl && (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center text-slate-300">
                  {cameraStatus === 'requesting' ? (
                    <>
                      <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
                      <p className="mt-3 text-sm font-semibold text-white">
                        Requesting Camera Permission...
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Accept the browser camera prompt to begin live waste scanning.
                      </p>
                    </>
                  ) : cameraError ? (
                    <>
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
                        <AlertCircle className="h-6 w-6" />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-white">
                        {cameraStatus === 'denied'
                          ? 'Camera Permission Denied'
                          : 'Camera Access Issue'}
                      </p>
                      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-300">
                        {cameraError}
                      </p>
                      <div className="mt-4 flex flex-wrap justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleStartCamera()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Retry Camera
                        </button>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Upload Image Instead
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                        <Camera className="h-7 w-7" />
                      </div>
                      <p className="mt-3 font-display text-base font-bold text-white">
                        Camera Preview Standby
                      </p>
                      <p className="mt-1 max-w-sm text-xs text-slate-400">
                        Click <strong>Start Camera</strong> to access your webcam, or drag &amp; drop / upload any waste photo here.
                      </p>
                    </>
                  )}
                </div>
              )}

              {/* Active Scanning Reticle & Scanline */}
              {(cameraStatus === 'active' || isAnalyzing) && (
                <div className="pointer-events-none absolute inset-0">
                  <div className="absolute inset-6 rounded-2xl border border-emerald-400/30">
                    <span className="absolute -top-0.5 -left-0.5 h-5 w-5 rounded-tl-lg border-t-2 border-l-2 border-emerald-400" />
                    <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-tr-lg border-t-2 border-r-2 border-emerald-400" />
                    <span className="absolute -bottom-0.5 -left-0.5 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-emerald-400" />
                    <span className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-br-lg border-b-2 border-r-2 border-emerald-400" />
                  </div>
                  {(isAnalyzing || realtimeEnabled) && (
                    <div className="animate-scanline h-16 w-full bg-gradient-to-b from-transparent via-emerald-400/20 to-transparent" />
                  )}
                </div>
              )}

              {/* Analyzing Overlay Pill */}
              {isAnalyzing && (
                <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-black/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" />
                  <span>Running AI Inference...</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {cameraStatus !== 'active' ? (
                <button
                  type="button"
                  onClick={() => void handleStartCamera()}
                  disabled={cameraStatus === 'requesting'}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0B3D2E] to-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-900/15 transition hover:from-[#093225] hover:to-emerald-500 disabled:opacity-60"
                >
                  <Camera className="h-4 w-4" />
                  <span>Start Camera</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopCamera}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-500"
                >
                  <CameraOff className="h-4 w-4" />
                  <span>Stop Camera</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => void runVideoInference('camera_capture')}
                disabled={cameraStatus !== 'active' || isAnalyzing}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200 dark:hover:bg-emerald-500/25"
              >
                <Scan className="h-4 w-4" />
                <span>Capture Image</span>
              </button>

              <button
                type="button"
                onClick={() => setRealtimeEnabled((prev) => !prev)}
                disabled={cameraStatus !== 'active'}
                aria-pressed={realtimeEnabled}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  realtimeEnabled
                    ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm hover:bg-emerald-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                <Activity className="h-4 w-4" />
                <span>
                  {realtimeEnabled ? 'Disable Real-Time' : 'Real-Time Detection'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-500/40 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <ImagePlus className="h-4 w-4" />
                <span>Upload Image</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                aria-label="Upload waste image for classification"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleImageFile(file);
                  e.target.value = '';
                }}
              />
            </div>

            {/* Active Engine Description Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-xs dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Cpu className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>
                  <strong>{ENGINE_METADATA[selectedEngine].name}:</strong>{' '}
                  {ENGINE_METADATA[selectedEngine].description}
                </span>
              </div>
            </div>
          </div>

          {/* Custom Teachable Machine Config Card */}
          {selectedEngine === 'teachable_machine' && (
            <div className="rounded-3xl border border-emerald-500/25 bg-white p-5 shadow-sm dark:border-emerald-400/20 dark:bg-[#0D1B16]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Teachable Machine / TensorFlow.js Model Adapter
                </h3>
                {tmModel && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <Check className="h-3.5 w-3.5" />
                    Loaded ({tmModel.labels.length} classes)
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Paste your exported Teachable Machine Image Model URL (containing <code>model.json</code> and <code>metadata.json</code>). Labels are automatically mapped to Organic/Wet, Recyclable/Dry, or Non-Recyclable/Dry.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="url"
                  value={tmUrlInput}
                  onChange={(e) => setTmUrlInput(e.target.value)}
                  placeholder="https://teachablemachine.withgoogle.com/models/YOUR_MODEL_ID/"
                  aria-label="Teachable Machine model URL"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-white/15 dark:bg-white/5 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => void handleLoadTeachableMachine()}
                  disabled={tmLoading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
                >
                  {tmLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>Load &amp; Validate</span>
                </button>
              </div>
              {tmError && (
                <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {tmError}
                </p>
              )}
              {tmModel && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tmModel.labels.map((label) => {
                    const mapped = resolveWasteEntry(label);
                    return (
                      <span
                        key={label}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                      >
                        {label} → {mapped.category}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Clearly Labelled Demo / Test Samples Strip */}
          {(showDemoPanel || selectedEngine === 'demo') && (
            <div className="rounded-3xl border border-purple-500/25 bg-purple-50/40 p-5 dark:border-purple-400/20 dark:bg-purple-950/15">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Demo / Test Mode Samples (Clearly Labelled Simulation)
                  </h3>
                </div>
                <span className="rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-bold text-purple-700 dark:text-purple-300">
                  Not Real Camera AI
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Use these labelled test scenarios to verify bin mapping, recyclable vs non-recyclable dry separation, and the &lt;60% uncertainty gate when no physical waste items are at hand.
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {DEMO_TEST_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleRunDemoSample(sample)}
                    className="flex flex-col items-start rounded-xl border border-purple-500/20 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-purple-500/50 hover:shadow-sm dark:border-white/10 dark:bg-[#0D1B16]"
                  >
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {sample.title}
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {sample.subtitle}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: CLASSIFICATION RESULT CARD */}
        <div className="lg:col-span-5">
          <ClassificationResultCard
            result={latestResult}
            isAnalyzing={isAnalyzing}
            realtimeEnabled={realtimeEnabled}
          />
        </div>
      </div>
    </section>
  );
}
