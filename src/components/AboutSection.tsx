import {
  ArrowRight,
  BrainCircuit,
  Camera,
  CheckCircle2,
  Database,
  Globe2,
  Layers,
  Leaf,
  ShieldCheck,
  Target,
} from 'lucide-react';

const PIPELINE_STEPS = [
  { step: '01', title: 'Camera / Upload', desc: 'Live MediaDevices stream or file upload' },
  { step: '02', title: 'Preprocessing', desc: 'Center-crop square & 224×224 normalization' },
  { step: '03', title: 'AI Inference', desc: 'ONNX Runtime Web (WasteWise + iAny)' },
  { step: '04', title: 'Confidence Gate', desc: '≥80% High · 60–79% Moderate · <60% Uncertain' },
  { step: '05', title: '3-Way Mapping', desc: 'Organic/Wet, Recyclable/Dry, Non-Recyclable/Dry' },
  { step: '06', title: 'Bin Routing & Log', desc: 'Wet/Dry bin indicator + IndexedDB & CSV' },
];

export function AboutSection() {
  return (
    <section
      id="about-project"
      className="border-t border-emerald-950/10 bg-gradient-to-b from-white to-emerald-50/40 py-14 dark:border-white/10 dark:from-[#07110D] dark:to-[#0A1813]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Engineering Architecture &amp; Sustainability Impact
          </p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            About Waste Recovery Machine
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            An AI-powered waste segregation solution designed to identify mixed waste and separate it into{' '}
            <strong>organic</strong>, <strong>recyclable</strong>, and{' '}
            <strong>non-recyclable</strong> categories, supporting efficient waste recovery and environmental sustainability.
          </p>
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
