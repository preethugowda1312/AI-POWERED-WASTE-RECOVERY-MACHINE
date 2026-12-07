import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Info,
  Leaf,
  Loader2,
  Package,
  Recycle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { CONFIDENCE_THRESHOLDS, UNCERTAIN_MESSAGE } from '../config/wasteMapping';
import type { ClassificationResult } from '../types/waste';

interface ClassificationResultCardProps {
  result: ClassificationResult | null;
  isAnalyzing: boolean;
  realtimeEnabled: boolean;
}

export function ClassificationResultCard({
  result,
  isAnalyzing,
  realtimeEnabled,
}: ClassificationResultCardProps) {
  if (isAnalyzing && !result) {
    return (
      <div className="flex h-full min-h-[460px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-[#0D1B16]">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
        <h3 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">
          Analyzing Waste Material...
        </h3>
        <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-400">
          Running 224×224 center-crop preprocessing and on-device neural network inference.
        </p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex h-full min-h-[460px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/80 p-8 text-center shadow-sm dark:border-white/15 dark:bg-[#0D1B16]/80">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
          <Sparkles className="h-8 w-8" />
        </div>
        <h3 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">
          Ready for Waste Identification
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Start your device camera and hold a waste item in front of the lens, upload a photo, or enable Real-Time Detection to classify waste into{' '}
          <strong className="text-emerald-700 dark:text-emerald-400">Organic / Wet</strong>,{' '}
          <strong className="text-sky-700 dark:text-sky-400">Recyclable / Dry</strong>, or{' '}
          <strong className="text-amber-700 dark:text-amber-400">Non-Recyclable / Dry</strong>.
        </p>

        <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-2.5 text-left text-xs">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-50/70 p-3 dark:bg-emerald-950/30">
            <p className="font-bold text-emerald-800 dark:text-emerald-300">≥ 80%</p>
            <p className="mt-0.5 text-slate-600 dark:text-slate-400">High confidence</p>
          </div>
          <div className="rounded-xl border border-sky-500/20 bg-sky-50/70 p-3 dark:bg-sky-950/30">
            <p className="font-bold text-sky-800 dark:text-sky-300">60–79%</p>
            <p className="mt-0.5 text-slate-600 dark:text-slate-400">Moderate confidence</p>
          </div>
          <div className="rounded-xl border border-amber-500/20 bg-amber-50/70 p-3 dark:bg-amber-950/30">
            <p className="font-bold text-amber-800 dark:text-amber-300">&lt; 60%</p>
            <p className="mt-0.5 text-slate-600 dark:text-slate-400">Uncertain / retry</p>
          </div>
        </div>
      </div>
    );
  }

  const isUncertain = result.category === 'UNCERTAIN';
  const isOrganic = result.category === 'ORGANIC_WET';
  const isRecyclableDry = result.category === 'RECYCLABLE_DRY';

  const headerAccent = isUncertain
    ? 'border-amber-500/35 bg-amber-50/70 dark:border-amber-400/30 dark:bg-amber-950/30'
    : isOrganic
      ? 'border-emerald-500/35 bg-emerald-50/70 dark:border-emerald-400/30 dark:bg-emerald-950/30'
      : isRecyclableDry
        ? 'border-sky-500/35 bg-sky-50/70 dark:border-sky-400/30 dark:bg-sky-950/30'
        : 'border-amber-600/35 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-950/30';

  const barColor = isUncertain
    ? 'bg-amber-500'
    : isOrganic
      ? 'bg-emerald-500'
      : isRecyclableDry
        ? 'bg-sky-500'
        : 'bg-amber-600';

  return (
    <motion.div
      key={result.id}
      initial={{ opacity: 0.7, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-900/5 sm:p-6 dark:border-white/10 dark:bg-[#0D1B16]"
    >
      <div>
        {/* Top Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-mono text-[11px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
              {isAnalyzing && <Loader2 className="h-3 w-3 animate-spin text-emerald-500" />}
              {realtimeEnabled ? 'REAL-TIME RESULT' : 'CLASSIFICATION RESULT'}
            </span>
            {result.isDemoMode && (
              <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-[11px] font-bold text-purple-700 dark:text-purple-300">
                <FlaskConical className="h-3 w-3" />
                DEMO / TEST MODE
              </span>
            )}
          </div>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {result.inferenceTimeMs} ms
          </span>
        </div>

        {/* Main Identity Header */}
        <div className={`mt-4 flex items-center gap-4 rounded-2xl border p-4 ${headerAccent}`}>
          {result.imageDataUrl && (
            <img
              src={result.imageDataUrl}
              alt={result.objectName}
              className="h-20 w-20 shrink-0 rounded-xl border border-black/10 object-cover shadow-sm dark:border-white/10"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {isUncertain ? 'Uncertain Frame' : 'Detected Object'}
              </span>
              <span className="rounded-md bg-black/5 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-white/10 dark:text-slate-300">
                label: {result.rawLabel}
              </span>
            </div>
            <h3 className="mt-1 font-display text-xl font-extrabold leading-tight text-slate-900 sm:text-2xl dark:text-white">
              {result.objectName}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  isUncertain
                    ? 'bg-amber-500/20 text-amber-900 dark:text-amber-200'
                    : isOrganic
                      ? 'bg-emerald-600 text-white'
                      : isRecyclableDry
                        ? 'bg-sky-600 text-white'
                        : 'bg-amber-600 text-white'
                }`}
              >
                {isUncertain ? (
                  <HelpCircle className="h-3.5 w-3.5" />
                ) : isOrganic ? (
                  <Leaf className="h-3.5 w-3.5" />
                ) : isRecyclableDry ? (
                  <Recycle className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )}
                {result.categoryLabel}
              </span>

              {result.hazardous && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-bold text-white">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Hazardous E-Waste
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Destination Bin + Confidence Row */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Recommended Bin
            </p>
            <div className="mt-1.5 flex items-center gap-2.5">
              {result.bin === 'WET_BIN' ? (
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Leaf className="h-5 w-5" />
                </span>
              ) : result.bin === 'DRY_BIN' ? (
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-white">
                  <Package className="h-5 w-5" />
                </span>
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-white">
                  <HelpCircle className="h-5 w-5" />
                </span>
              )}
              <div>
                <p className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                  {result.binLabel}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {result.bin === 'WET_BIN'
                    ? 'Green Compostable Stream'
                    : result.bin === 'DRY_BIN'
                      ? result.recyclable
                        ? 'Blue Bin · Recyclable Material'
                        : 'Blue Bin · Non-Recyclable Dry'
                      : 'Confidence below 60%'}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Confidence
              </p>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  result.confidenceTier === 'HIGH'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : result.confidenceTier === 'MODERATE'
                      ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                {result.confidenceTier === 'HIGH'
                  ? 'High Confidence'
                  : result.confidenceTier === 'MODERATE'
                    ? 'Moderate Confidence'
                    : 'Low / Uncertain'}
              </span>
            </div>

            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                {result.confidence.toFixed(1)}%
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                (Gate ≥ {CONFIDENCE_THRESHOLDS.MODERATE}%)
              </span>
            </div>

            <div className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                style={{ width: `${Math.min(100, Math.max(0, result.confidence))}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-slate-900/30 dark:bg-white/40"
                style={{ left: `${CONFIDENCE_THRESHOLDS.MODERATE}%` }}
                title="60% threshold"
              />
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-slate-900/30 dark:bg-white/40"
                style={{ left: `${CONFIDENCE_THRESHOLDS.HIGH}%` }}
                title="80% high-confidence threshold"
              />
            </div>
          </div>
        </div>

        {/* Uncertain Alert or Explanation & Disposal Instruction */}
        {isUncertain ? (
          <div className="mt-4 rounded-2xl border border-amber-500/40 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-400/30 dark:bg-amber-950/40 dark:text-amber-200">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="font-bold">{UNCERTAIN_MESSAGE}</p>
                <p className="mt-1 text-xs opacity-90">
                  {result.explanation} {result.recyclingTip}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Info className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Brief Explanation
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {result.explanation}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-50/50 p-4 dark:border-emerald-400/20 dark:bg-emerald-950/25">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Disposal &amp; Recovery Instruction
              </p>
              <p className="mt-1 text-sm font-medium leading-relaxed text-slate-800 dark:text-slate-200">
                {result.disposalInstruction}
              </p>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                Tip: {result.recyclingTip}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Top Candidates Breakdown */}
      <div className="mt-4 border-t border-slate-100 pt-4 dark:border-white/10">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold uppercase tracking-wider">
            Model Probability Breakdown
          </span>
          <span className="font-mono">{result.engineDisplayName}</span>
        </div>
        <div className="mt-2.5 space-y-2">
          {result.topPredictions.slice(0, 3).map((pred) => {
            const pct = Math.round(pred.confidence * 1000) / 10;
            return (
              <div key={pred.label} className="flex items-center gap-3 text-xs">
                <span className="w-28 truncate font-mono font-medium text-slate-700 dark:text-slate-300">
                  {pred.label}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-600/80 dark:bg-emerald-400/80"
                    style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                  />
                </div>
                <span className="w-12 text-right font-mono font-semibold text-slate-700 dark:text-slate-300">
                  {pct.toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
