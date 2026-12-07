import { Recycle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-emerald-950/10 bg-white py-8 dark:border-white/10 dark:bg-[#07110D]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B3D2E] text-white">
            <Recycle className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Waste Recovery Machine
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Turn Mixed Waste Into Separated Resources.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          AI-Powered Environmental Engineering Prototype · ONNX Runtime Web + TensorFlow.js + FastAPI
        </p>
      </div>
    </footer>
  );
}
