import { useState } from 'react';
import { Menu, Moon, Recycle, Sun, X } from 'lucide-react';

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  modelReady: boolean;
  modelLoading: boolean;
  activeSection: string;
}

const NAV_LINKS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'live-detection', label: 'Live Detection' },
  { id: 'waste-history', label: 'Waste History' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'about-project', label: 'About Project' },
];

export function Navbar({
  theme,
  onToggleTheme,
  modelReady,
  modelLoading,
  activeSection,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-950/10 bg-white/85 backdrop-blur-xl transition-colors dark:border-emerald-400/10 dark:bg-[#07110D]/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="#dashboard"
          className="flex items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B3D2E] to-emerald-500 text-white shadow-md shadow-emerald-900/20">
            <Recycle className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-display text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-white">
              Waste Recovery Machine
            </span>
            <span className="hidden text-[11px] font-medium text-emerald-700 sm:block dark:text-emerald-400">
              Turn Mixed Waste Into Separated Resources
            </span>
          </div>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  isActive
                    ? 'bg-emerald-950/5 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 sm:flex dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
            title="On-device ONNX AI model readiness"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                modelReady
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]'
                  : modelLoading
                    ? 'animate-pulse bg-amber-500'
                    : 'bg-slate-400'
              }`}
            />
            <span>
              {modelReady ? 'AI Engine Ready' : modelLoading ? 'Loading AI...' : 'AI Standby'}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-emerald-500/40 hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 lg:hidden dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200/80 bg-white px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#07110D]"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-900 dark:text-slate-200 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
