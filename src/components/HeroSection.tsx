import { motion } from 'framer-motion';
import { ArrowRight, Camera, Cpu, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import type { AnalyticsSummary } from '../types/waste';

interface HeroSectionProps {
  summary: AnalyticsSummary;
  onStartDetection: () => void;
}

export function HeroSection({ summary, onStartDetection }: HeroSectionProps) {
  return (
    <section
      id="dashboard"
      className="relative overflow-hidden border-b border-emerald-950/10 bg-gradient-to-b from-emerald-50/70 via-white to-[#F6F8F7] py-12 sm:py-16 lg:py-20 dark:border-emerald-400/10 dark:from-[#0B1D16] dark:via-[#081510] dark:to-[#07110D]"
    >
      <div className="eco-grid-bg pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl dark:bg-emerald-500/10" />
      <div className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-700/20 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-900 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>WASTE RECOVERY MACHINE · LIVE PROTOTYPE</span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              Smart Waste.{' '}
              <span className="bg-gradient-to-r from-[#0B3D2E] via-emerald-600 to-teal-500 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-300">
                Smarter Recovery.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              AI-powered waste identification and segregation for a cleaner environment.
              Analyze live webcam frames or uploaded images in-browser to route items into{' '}
              <strong className="font-semibold text-emerald-800 dark:text-emerald-300">
                Organic / Wet
              </strong>
              ,{' '}
              <strong className="font-semibold text-sky-700 dark:text-sky-300">
                Recyclable / Dry
              </strong>
              , and{' '}
              <strong className="font-semibold text-amber-700 dark:text-amber-300">
                Non-Recyclable / Dry
              </strong>{' '}
              streams.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onStartDetection}
                className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#0B3D2E] to-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition hover:-translate-y-0.5 hover:from-[#093225] hover:to-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <Camera className="h-4 w-4" />
                <span>Start Waste Detection</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href="#about-project"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-emerald-600/40 hover:bg-emerald-50/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
              >
                <span>Explore Project</span>
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl border border-emerald-950/10 bg-white/90 p-6 shadow-xl shadow-emerald-950/5 backdrop-blur-md dark:border-white/10 dark:bg-[#0D1B16]/90">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/10">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    System Telemetry
                  </p>
                  <p className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                    Turn Mixed Waste Into Separated Resources
                  </p>
                </div>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  ONNX + TF.js
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-50 p-3.5 dark:bg-white/5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Items Analyzed</p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {summary.totalDetected}
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-50/80 p-3.5 dark:bg-emerald-500/10">
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">Recovery Rate</p>
                  <p className="mt-1 font-display text-2xl font-bold text-emerald-900 dark:text-emerald-200">
                    {summary.segregationPercentage}%
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2.5">
                  <Cpu className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>Client-side ONNX Runtime Web + optional Teachable Machine & FastAPI</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Layers className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                  <span>Distinguishes Recyclable Dry from Non-Recyclable Dry materials</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>Confidence gate rejects uncertain frames below 60%</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
