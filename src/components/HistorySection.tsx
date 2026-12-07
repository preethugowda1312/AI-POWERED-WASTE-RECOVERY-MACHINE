import { useMemo, useState } from 'react';
import {
  Download,
  Filter,
  FlaskConical,
  History,
  Search,
  Trash2,
} from 'lucide-react';
import type { BinDestination, DetectionRecord, WasteCategory } from '../types/waste';
import { exportHistoryToCsv } from '../utils/csvExport';

interface HistorySectionProps {
  records: DetectionRecord[];
  onDeleteRecord: (id: string) => void;
  onClearHistory: () => void;
}

export function HistorySection({
  records,
  onDeleteRecord,
  onClearHistory,
}: HistorySectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | Exclude<WasteCategory, 'UNCERTAIN'>>('ALL');
  const [binFilter, setBinFilter] = useState<'ALL' | Exclude<BinDestination, 'UNCERTAIN'>>('ALL');

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (categoryFilter !== 'ALL' && rec.category !== categoryFilter) return false;
      if (binFilter !== 'ALL' && rec.bin !== binFilter) return false;
      if (
        q &&
        !rec.objectName.toLowerCase().includes(q) &&
        !rec.rawLabel.toLowerCase().includes(q) &&
        !rec.categoryLabel.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [binFilter, categoryFilter, records, searchQuery]);

  return (
    <section id="waste-history" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Audit Log &amp; Reporting
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Detection History
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportHistoryToCsv(filteredRecords)}
            disabled={filteredRecords.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B3D2E] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download CSV Report</span>
          </button>

          <button
            type="button"
            onClick={onClearHistory}
            disabled={records.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-[#0D1B16]">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search detected objects or raw labels..."
            aria-label="Search detection history"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-4 pl-10 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            <span>Filters:</span>
          </div>

          <select
            aria-label="Filter by waste category"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'ALL' | Exclude<WasteCategory, 'UNCERTAIN'>)
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            <option value="ALL">All Categories</option>
            <option value="ORGANIC_WET">Organic / Wet Waste</option>
            <option value="RECYCLABLE_DRY">Recyclable / Dry Waste</option>
            <option value="NON_RECYCLABLE_DRY">Non-Recyclable / Dry Waste</option>
          </select>

          <select
            aria-label="Filter by bin destination"
            value={binFilter}
            onChange={(e) =>
              setBinFilter(e.target.value as 'ALL' | Exclude<BinDestination, 'UNCERTAIN'>)
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            <option value="ALL">All Bins</option>
            <option value="WET_BIN">WET WASTE BIN</option>
            <option value="DRY_BIN">DRY WASTE BIN</option>
          </select>
        </div>
      </div>

      {/* Table or Empty State */}
      {filteredRecords.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-white/15 dark:bg-[#0D1B16]">
          <History className="h-10 w-10 text-slate-400" />
          <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
            {records.length === 0 ? 'No Detections Recorded Yet' : 'No Matching Records Found'}
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
            {records.length === 0
              ? 'Each confident waste classification (≥ 60%) is logged locally in IndexedDB with timestamp, bin routing, and confidence score.'
              : 'Try adjusting your search text or category/bin filter criteria.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#0D1B16]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">S.No</th>
                  <th className="px-4 py-3.5">Object Name</th>
                  <th className="px-4 py-3.5">Waste Category</th>
                  <th className="px-4 py-3.5">Bin Destination</th>
                  <th className="px-4 py-3.5">Confidence</th>
                  <th className="px-4 py-3.5">Date &amp; Time</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {filteredRecords.map((rec) => {
                  const categoryBadge =
                    rec.category === 'ORGANIC_WET'
                      ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                      : rec.category === 'RECYCLABLE_DRY'
                        ? 'bg-sky-500/15 text-sky-800 dark:text-sky-300'
                        : 'bg-amber-500/15 text-amber-800 dark:text-amber-300';

                  const binBadge =
                    rec.bin === 'WET_BIN'
                      ? 'border-emerald-500/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-sky-500/30 bg-sky-50 text-sky-800 dark:bg-sky-950/40 dark:text-sky-300';

                  return (
                    <tr
                      key={rec.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                        #{rec.serialNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {rec.thumbnailDataUrl && (
                            <img
                              src={rec.thumbnailDataUrl}
                              alt={rec.objectName}
                              className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-white/10"
                            />
                          )}
                          <div>
                            <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                              <span>{rec.objectName}</span>
                              {rec.isDemoMode && (
                                <span
                                  title="Simulated Demo Sample"
                                  className="inline-flex items-center gap-0.5 rounded bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-bold text-purple-700 dark:text-purple-300"
                                >
                                  <FlaskConical className="h-2.5 w-2.5" />
                                  DEMO
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              {rec.rawLabel}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${categoryBadge}`}
                        >
                          {rec.categoryLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-bold ${binBadge}`}
                        >
                          {rec.binLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {rec.confidence.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                        {new Date(rec.timestamp).toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec.id)}
                          aria-label={`Delete record #${rec.serialNumber}`}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
