import { useState } from 'react';
import {
  ArrowRight,
  BrainCircuit,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Database,
  ExternalLink,
  Globe2,
  Layers,
  Leaf,
  ShieldCheck,
  Target,
} from 'lucide-react';

const PROJECT_LIVE_URL =
  (import.meta.env.VITE_LIVE_PROJECT_URL as string | undefined)?.trim() ||
  'https://waste-recovery-machine.vercel.app';

const PROJECT_REPO_URL =
  'https://github.com/preethugowda1312/AI-POWERED-WASTE-RECOVERY-MACHINE';

const PIPELINE_STEPS = [
  { step: '01', title: 'Camera / Upload', desc: 'Live MediaDevices stream or file upload' },
  { step: '02', title: 'Preprocessing', desc: 'Center-crop square & 224×224 normalization' },
  { step: '03', title: 'AI Inference', desc: 'ONNX Runtime Web (WasteWise + iAny)' },
  { step: '04', title: 'Confidence Gate', desc: '≥80% High · 60–79% Moderate · <60% Uncertain' },
  { step: '05', title: '3-Way Mapping', desc: 'Organic/Wet, Recyclable/Dry, Non-Recyclable/Dry' },
  { step: '06', title: 'Bin Routing & Log', desc: 'Wet/Dry bin indicator + IndexedDB & CSV' },
];

export function AboutSection() {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(PROJECT_LIVE_URL);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <section
      id="about-project"
      className="border-t border-emerald-950/10 bg-gradient-to-b from-white to-emerald-50/40 py-14 dark:border-white/10 dark:from-[#07110D] dark:to-[#0A1813]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Engineering Architecture &amp; Sustainability Impact
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
              About Waste Recovery Machine
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              <strong>Waste Recovery Machine</strong> (<em>&ldquo;Turn Mixed Waste Into Separated Resources&rdquo;</em>) is an AI-powered waste segregation prototype designed to identify mixed municipal waste in real time and separate it into{' '}
              <strong>Organic / Wet</strong>, <strong>Recyclable / Dry</strong>, and{' '}
              <strong>Non-Recyclable / Dry</strong> streams, supporting cleaner material recovery and environmental sustainability.
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Using live browser camera capture or image uploads, frames are preprocessed and evaluated on-device with dual pretrained ONNX waste-classification models (plus optional Teachable Machine TF.js and FastAPI support). Every detection passes a 60% / 80% confidence gate before routing to the Wet or Dry Smart Bin indicator, updating live Recharts analytics, and logging to exportable IndexedDB history.
            </p>
          </div>

          <div className="rounded-3xl border border-emerald-950/10 bg-white p-5 shadow-sm lg:col-span-5 dark:border-white/10 dark:bg-[#0D1B16]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                <Globe2 className="h-3.5 w-3.5" />
                Project Link &amp; Repository
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                v1.0 Prototype
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Access the live HTTPS deployment (camera-enabled) and the full source repository, ONNX models, and FastAPI backend:
            </p>

            <a
              href={PROJECT_LIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-emerald-600/25 bg-emerald-50/70 px-4 py-3 text-xs font-semibold text-emerald-950 transition hover:border-emerald-500 hover:bg-emerald-100/70 dark:border-emerald-400/25 dark:bg-emerald-950/35 dark:text-emerald-200 dark:hover:bg-emerald-950/60"
            >
              <span className="truncate font-mono">{PROJECT_LIVE_URL}</span>
              <ExternalLink className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
            </a>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <a
                href={PROJECT_LIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3D2E] px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <span>Open Live Site</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={PROJECT_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <span>GitHub Repo</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 6-Stage AI Pipeline */}
        <div className="mt-8 rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#0D1B16]">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            End-to-End AI Classification Pipeline
          </h3>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {PIPELINE_STEPS.map((item, idx) => (
              <div
                key={item.step}
                className="relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    STAGE {item.step}
                  </span>
                  <h4 className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
                {idx < PIPELINE_STEPS.length - 1 && (
                  <ArrowRight className="mt-2 hidden h-4 w-4 text-emerald-500 lg:block" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Objective, Features, Benefits */}
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#0D1B16]">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              <Target className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
              Core Engineering Objective
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Eliminate cross-contamination in mixed waste streams by automating source-level recognition. Dry materials are never blindly assumed recyclable—film plastics, multilayer wrappers, and soiled packaging are explicitly separated from clean PET, paper, cardboard, glass, and metal.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#0D1B16]">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-700 dark:text-sky-300">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
              Key Technical Features
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <Camera className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Real MediaDevices webcam streaming with multi-camera switching</span>
              </li>
              <li className="flex items-start gap-2">
                <BrainCircuit className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Dual pretrained ONNX engines + Teachable Machine TF.js adapter</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Strict &lt;60% uncertainty rejection &amp; extensible mapping table</span>
              </li>
              <li className="flex items-start gap-2">
                <Database className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>IndexedDB local persistence, CSV export &amp; optional FastAPI SQLite API</span>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#0D1B16]">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500/15 text-teal-700 dark:text-teal-300">
              <Globe2 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
              Environmental Benefits
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Increases pure compost feedstock by isolating wet organic waste</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Protects recyclable paper &amp; PET bales from soiled wrappers</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Reduces landfill methane emissions &amp; manual sorting hazards</span>
              </li>
              <li className="flex items-start gap-2">
                <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Edge-ready WASM execution requires zero cloud round-trips</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Model Attribution & Transparency Note */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white/80 p-5 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:bg-[#0D1B16]/80 dark:text-slate-400">
          <strong className="text-slate-900 dark:text-white">Pretrained AI Model Transparency:</strong>{' '}
          Default on-device inference runs two verified open-source ONNX waste models via{' '}
          <code>onnxruntime-web</code>: (1) <strong>WasteWise YOLOv8n-cls</strong> (
          <code>SriramRokkam/wastewise-garbage-cls</code>, Apache-2.0, 8 classes: battery, biological, cardboard, glass, metal, paper, plastic, trash) and (2) <strong>iAny MobileNetV2 Waste-v1</strong> (
          <code>sengtha/iany-waste-v1</code>, CC-BY-4.0, 7 classes: can, glass, organic, other, paper, plastic_bottle, plastic_other). Application confidence thresholds (≥80% High, 60–79% Moderate, &lt;60% Uncertain) govern routing reliability in this prototype.
        </div>
      </div>
    </section>
  );
}
