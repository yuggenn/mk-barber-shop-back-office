import { useState } from 'react';
import { Segmented } from '../../../components/base/Segmented';
import { BranchId, BRANCHES } from '../../../mocks/branches';
import { REVENUE_7_DAYS, REVENUE_14_DAYS, REVENUE_12_MONTHS, SeriesPoint } from '../../../mocks/sales';
import { formatRM } from '../../../lib/chartColors';

type RangeKey = '7d' | '14d' | '12m';

interface SalesTrendProps {
  selectedBranch: BranchId;
}

export function SalesTrend({ selectedBranch }: SalesTrendProps) {
  const [range, setRange] = useState<RangeKey>('7d');

  const series: SeriesPoint[] =
    range === '7d'
      ? REVENUE_7_DAYS
      : range === '14d'
      ? REVENUE_14_DAYS
      : REVENUE_12_MONTHS;

  const getPointTotal = (pt: SeriesPoint): number => {
    if (selectedBranch === 'all') {
      return pt['setia-prima'] + pt['setia-taipan'] + pt['setia-indah'];
    }
    return pt[selectedBranch];
  };

  const totals = series.map(getPointTotal);
  const maxVal = Math.max(...totals, 1);
  const periodSum = totals.reduce((a, b) => a + b, 0);
  const periodAvg = Math.round(periodSum / series.length);

  const branchTitle =
    selectedBranch === 'all'
      ? 'All 3 Branches Combined'
      : BRANCHES.find((b) => b.id === selectedBranch)?.shortName ?? '';

  return (
    <div className="p-6 rounded-xl bg-[#111724] border border-slate-800/80 flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <h2 className="text-base font-bold text-white">Revenue Trend</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {branchTitle} · Total{' '}
            <span className="font-mono tabular-nums text-slate-200 font-semibold">
              {formatRM(periodSum)}
            </span>{' '}
            · Avg{' '}
            <span className="font-mono tabular-nums text-slate-200 font-semibold">
              {formatRM(periodAvg)}
            </span>
          </p>
        </div>
        <Segmented<RangeKey>
          size="sm"
          ariaLabel="Revenue trend time range"
          value={range}
          onChange={setRange}
          options={[
            { value: '7d', label: '7 Days' },
            { value: '14d', label: '14 Days' },
            { value: '12m', label: '12 Months' },
          ]}
        />
      </div>

      {/* Bar Chart */}
      <div className="mt-6">
        <div className="h-52 flex items-end gap-2 sm:gap-3 pt-6 pb-2 border-b border-slate-800/80">
          {series.map((pt) => {
            const total = getPointTotal(pt);
            const heightPct = Math.max(Math.round((total / maxVal) * 100), 8);

            if (selectedBranch === 'all') {
              const pPct = Math.round((pt['setia-prima'] / total) * 100);
              const tPct = Math.round((pt['setia-taipan'] / total) * 100);
              const iPct = Math.max(100 - pPct - tPct, 0);

              return (
                <div
                  key={pt.label}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                >
                  <div className="mb-1.5 text-[10px] font-mono tabular-nums text-slate-400 group-hover:text-amber-300 transition-colors">
                    {range === '12m' ? `${Math.round(total / 1000)}k` : total.toLocaleString()}
                  </div>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full max-w-[38px] rounded-t-md overflow-hidden flex flex-col justify-end bg-slate-800/50"
                    title={`${pt.label}: ${formatRM(total)}`}
                  >
                    <div style={{ height: `${iPct}%` }} className="bg-emerald-500/90 w-full" />
                    <div style={{ height: `${tPct}%` }} className="bg-sky-500/90 w-full" />
                    <div style={{ height: `${pPct}%` }} className="bg-amber-500 w-full" />
                  </div>
                </div>
              );
            }

            const barColor =
              selectedBranch === 'setia-prima'
                ? 'bg-amber-500'
                : selectedBranch === 'setia-taipan'
                ? 'bg-sky-500'
                : 'bg-emerald-500';

            return (
              <div
                key={pt.label}
                className="flex-1 flex flex-col items-center justify-end h-full group"
              >
                <div className="mb-1.5 text-[10px] font-mono tabular-nums text-slate-400 group-hover:text-white transition-colors">
                  {range === '12m' ? `${Math.round(total / 1000)}k` : total.toLocaleString()}
                </div>
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full max-w-[38px] rounded-t-md ${barColor} transition-opacity group-hover:opacity-90`}
                  title={`${pt.label}: ${formatRM(total)}`}
                />
              </div>
            );
          })}
        </div>

        {/* X-Axis Labels */}
        <div className="flex items-center gap-2 sm:gap-3 pt-2.5">
          {series.map((pt) => (
            <div
              key={pt.label}
              className="flex-1 text-center text-[11px] font-mono tabular-nums text-slate-400 truncate"
            >
              {pt.label}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-4 pt-3 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" />
              <span>Setia Prima</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-sky-500 inline-block" />
              <span>Setia Taipan</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
              <span>Setia Indah</span>
            </span>
          </div>
          <span className="font-mono tabular-nums text-slate-400">
            Values in Malaysian Ringgit (RM)
          </span>
        </div>
      </div>
    </div>
  );
}
