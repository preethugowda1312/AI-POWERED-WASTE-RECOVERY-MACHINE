import { motion } from 'framer-motion';
import { AlertOctagon, CheckCircle2, Leaf, Package, Recycle } from 'lucide-react';
import type { AnalyticsSummary, ClassificationResult } from '../types/waste';

interface SmartBinsSectionProps {
  latestResult: ClassificationResult | null;
  summary: AnalyticsSummary;
}

export function SmartBinsSection({ latestResult, summary }: SmartBinsSectionProps) {
  const isWetActive = latestResult?.bin === 'WET_BIN';
  const isDryActive = latestResult?.bin === 'DRY_BIN';
  const isDryRecyclable = latestResult?.category === 'RECYCLABLE_DRY';
  const isDryNonRecyclable = latestResult?.category === 'NON_RECYCLABLE_DRY';

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Smart Segregation Hardware Mapping
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Smart Bin Routing Indicators
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Real-time destination indicator separating wet organics, recyclable dry, and non-recyclable dry streams.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* WET WASTE BIN */}
        <motion.div
          animate={isWetActive ? { scale: [1, 1.01, 1] } : { scale: 1 }}
          transition={{ duration: 0.4 }}
          className={`relative overflow-hidden rounded-3xl border-2 p-6 transition-all sm:p-7 ${
            isWetActive
              ? 'border-emerald-500 bg-gradient-to-br from-emerald-50 via-white to-emerald-100/60 shadow-xl shadow-emerald-500/15 dark:border-emerald-400 dark:from-emerald-950/70 dark:via-[#0D1B16] dark:to-emerald-900/30'
              : 'border-emerald-200/80 bg-white shadow-sm dark:border-emerald-500/20 dark:bg-[#0D1B16]'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-green-500 text-white shadow-lg shadow-emerald-600/25">
                <Leaf className="h-7 w-7" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  Green Bin · Wet Stream
                </span>
                <h3 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                  WET WASTE BIN
                </h3>
              </div>
            </div>

            {isWetActive && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
                <CheckCircle2 className="h-3.5 w-3.5" />
                ACTIVE ROUTE
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Dedicated to <strong>Organic / Wet Waste</strong>: biodegradable food scraps, vegetable & fruit peels, garden leaves, tea waste, and compostable organics.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-emerald-900/10 bg-emerald-50/70 p-4 dark:border-emerald-400/15 dark:bg-emerald-950/35">
            <div>
              <p className="text-xs font-medium text-emerald-800/80 dark:text-emerald-300/80">
                Wet Items Routed
              </p>
              <p className="mt-0.5 font-display text-2xl font-bold text-emerald-900 dark:text-emerald-200">
                {summary.wetCount}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-800/80 dark:text-emerald-300/80">
                Share of Total
              </p>
              <p className="mt-0.5 font-display text-2xl font-bold text-emerald-900 dark:text-emerald-200">
                {summary.totalDetected > 0
                  ? `${Math.round((summary.wetCount / summary.totalDetected) * 1000) / 10}%`
                  : '0%'}
              </p>
            </div>
          </div>

          {isWetActive && latestResult && (
            <div className="mt-4 rounded-xl border border-emerald-500/30 bg-white/80 px-4 py-3 text-xs font-medium text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
              Latest Match: <strong>{latestResult.objectName}</strong> ({latestResult.confidence.toFixed(1)}%) → Compost / Biogas Recovery
            </div>
          )}
        </motion.div>

        {/* DRY WASTE BIN */}
        <motion.div
          animate={isDryActive ? { scale: [1, 1.01, 1] } : { scale: 1 }}
          transition={{ duration: 0.4 }}
          className={`relative overflow-hidden rounded-3xl border-2 p-6 transition-all sm:p-7 ${
            isDryActive
              ? 'border-sky-500 bg-gradient-to-br from-sky-50 via-white to-blue-100/60 shadow-xl shadow-sky-500/15 dark:border-sky-400 dark:from-sky-950/60 dark:via-[#0D1B16] dark:to-blue-900/25'
              : 'border-sky-200/80 bg-white shadow-sm dark:border-sky-500/20 dark:bg-[#0D1B16]'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-600 to-blue-500 text-white shadow-lg shadow-sky-600/25">
                <Package className="h-7 w-7" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                  Blue Bin · Dry Stream
                </span>
                <h3 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                  DRY WASTE BIN
                </h3>
              </div>
            </div>

            {isDryActive && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
                <CheckCircle2 className="h-3.5 w-3.5" />
                ACTIVE ROUTE
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Receives dry waste while strictly separating <strong>Recyclable</strong> materials from{' '}
            <strong>Non-Recyclable</strong> dry waste so clean recyclables are never contaminated.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div
              className={`rounded-2xl border p-3.5 transition ${
                isDryRecyclable
                  ? 'border-sky-500 bg-sky-100/80 ring-2 ring-sky-500/30 dark:border-sky-400 dark:bg-sky-900/40'
                  : 'border-sky-900/10 bg-sky-50/70 dark:border-sky-400/15 dark:bg-sky-950/30'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-800 dark:text-sky-300">
                  <Recycle className="h-3.5 w-3.5" />
                  Recyclable Dry
                </span>
                {isDryRecyclable && (
                  <span className="h-2 w-2 rounded-full bg-sky-500" />
                )}
              </div>
              <p className="mt-1 font-display text-2xl font-bold text-sky-950 dark:text-sky-100">
                {summary.recyclableCount}
              </p>
              <p className="text-[11px] text-sky-700/80 dark:text-sky-300/70">
                PET, paper, cardboard, cans, glass
              </p>
            </div>

            <div
              className={`rounded-2xl border p-3.5 transition ${
                isDryNonRecyclable
                  ? 'border-amber-500 bg-amber-100/80 ring-2 ring-amber-500/30 dark:border-amber-400 dark:bg-amber-900/35'
                  : 'border-amber-900/10 bg-amber-50/70 dark:border-amber-400/15 dark:bg-amber-950/25'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <AlertOctagon className="h-3.5 w-3.5" />
                  Non-Recyclable Dry
                </span>
                {isDryNonRecyclable && (
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                )}
              </div>
              <p className="mt-1 font-display text-2xl font-bold text-amber-950 dark:text-amber-100">
                {summary.nonRecyclableCount}
              </p>
              <p className="text-[11px] text-amber-800/80 dark:text-amber-300/70">
                Wrappers, soiled packaging, mixed trash
              </p>
            </div>
          </div>

          {isDryActive && latestResult && (
            <div
              className={`mt-4 rounded-xl border px-4 py-3 text-xs font-medium ${
                isDryRecyclable
                  ? 'border-sky-500/30 bg-white/80 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200'
                  : 'border-amber-500/35 bg-white/80 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
              }`}
            >
              Latest Match: <strong>{latestResult.objectName}</strong> ({latestResult.confidence.toFixed(1)}%) →{' '}
              {isDryRecyclable
                ? 'Sub-stream: Clean Recyclable Recovery'
                : latestResult.hazardous
                  ? 'Sub-stream: Hazardous / E-Waste Drop-off'
                  : 'Sub-stream: Non-Recyclable Residual Dry'}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
