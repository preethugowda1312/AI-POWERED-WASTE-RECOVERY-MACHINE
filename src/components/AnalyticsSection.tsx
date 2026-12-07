import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertOctagon,
  BarChart3,
  Leaf,
  Package,
  Percent,
  Recycle,
  RotateCcw,
  ScanLine,
} from 'lucide-react';
import type { AnalyticsSummary, DetectionRecord } from '../types/waste';
import { buildCategoryChartData, buildTimelineChartData } from '../utils/analytics';

interface AnalyticsSectionProps {
  summary: AnalyticsSummary;
  records: DetectionRecord[];
  onResetAnalytics: () => void;
}

export function AnalyticsSection({
  summary,
  records,
  onResetAnalytics,
}: AnalyticsSectionProps) {
  const categoryData = buildCategoryChartData(summary);
  const timelineData = buildTimelineChartData(records);

  const binBreakdownData = [
    { name: 'Wet Bin', count: summary.wetCount, fill: '#10b981' },
    { name: 'Dry (Recyclable)', count: summary.recyclableCount, fill: '#0ea5e9' },
    { name: 'Dry (Non-Recyclable)', count: summary.nonRecyclableCount, fill: '#f59e0b' },
  ];

  const kpis = [
    {
      label: 'Total Items Detected',
      value: summary.totalDetected,
      icon: ScanLine,
      tone: 'text-slate-900 dark:text-white',
      bg: 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200',
    },
    {
      label: 'Wet Waste Count',
      value: summary.wetCount,
      icon: Leaf,
      tone: 'text-emerald-700 dark:text-emerald-300',
      bg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    },
    {
      label: 'Dry Waste Count',
      value: summary.dryCount,
      icon: Package,
      tone: 'text-sky-700 dark:text-sky-300',
      bg: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    },
    {
      label: 'Recyclable Waste Count',
      value: summary.recyclableCount,
      icon: Recycle,
      tone: 'text-teal-700 dark:text-teal-300',
      bg: 'bg-teal-500/15 text-teal-700 dark:text-teal-300',
    },
    {
      label: 'Non-Recyclable Waste',
      value: summary.nonRecyclableCount,
      icon: AlertOctagon,
      tone: 'text-amber-700 dark:text-amber-300',
      bg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    },
    {
      label: 'Waste Segregation %',
      value: `${summary.segregationPercentage}%`,
      icon: Percent,
      tone: 'text-emerald-800 dark:text-emerald-200',
      bg: 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300',
    },
  ];

  return (
    <section
      id="analytics"
      className="border-t border-emerald-950/10 bg-slate-50/70 py-12 dark:border-white/10 dark:bg-[#081510]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Recovery Telemetry &amp; Metrics
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              Segregation Analytics Dashboard
            </h2>
          </div>

          <button
            type="button"
            onClick={onResetAnalytics}
            disabled={records.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Analytics</span>
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-white/10 dark:bg-[#0D1B16]"
              >
                <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${kpi.bg}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </p>
                <p className={`mt-1 font-display text-2xl font-extrabold ${kpi.tone}`}>
                  {kpi.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Charts */}
        {records.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/80 p-10 text-center dark:border-white/15 dark:bg-[#0D1B16]/80">
            <BarChart3 className="h-10 w-10 text-slate-400" />
            <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
              No Analytics Data Yet
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
              Scan an item via webcam, upload a waste photo, or try a Demo Test Sample above to populate interactive distribution and recovery charts.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {/* Donut Chart */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0D1B16]">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Waste Category Distribution
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Organic/Wet vs Recyclable Dry vs Non-Recyclable Dry
              </p>
              <div className="mt-4 h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={4}
                    >
                      {categoryData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid rgba(148,163,184,0.25)',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs">
                {categoryData.map((d) => (
                  <div key={d.name} className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    <span className="text-slate-600 dark:text-slate-300">
                      {d.name}: <strong>{d.value}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bar Chart */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0D1B16]">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Bin &amp; Recyclability Breakdown
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Recyclable Dry Share: <strong>{summary.recyclableOfDryPercentage}%</strong> of Dry Bin
              </p>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={binBreakdownData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid rgba(148,163,184,0.25)',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" radius={[10, 10, 0, 0]}>
                      {binBreakdownData.map((item) => (
                        <Cell key={item.name} fill={item.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Confidence Trend Chart */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0D1B16]">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Detection Confidence Trend
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Average confidence: <strong>{summary.averageConfidence}%</strong> across recent scans
              </p>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="confFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid rgba(148,163,184,0.25)',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="confidence"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#confFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
