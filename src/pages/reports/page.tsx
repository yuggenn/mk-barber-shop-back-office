import { useState } from 'react';
import { Segmented } from '../../components/base/Segmented';
import { BRANCHES, BranchId } from '../../mocks/branches';
import { Barber } from '../../mocks/barbers';
import { SERVICES } from '../../mocks/services';
import {
  REVENUE_12_MONTHS,
  BUSIEST_HOURS,
  YEAR_BY_YEAR_GRID,
} from '../../mocks/sales';
import { computeReportSummary, ReportPeriod } from '../../lib/analytics';
import { formatRM } from '../../lib/chartColors';

interface ReportsPageProps {
  selectedBranch: BranchId;
  onSelectBranch: (branch: BranchId) => void;
  barbers: Barber[];
}

export function ReportsPage({
  selectedBranch,
  onSelectBranch,
  barbers,
}: ReportsPageProps) {
  const [period, setPeriod] = useState<ReportPeriod>('ytd');

  const summary = computeReportSummary(period, selectedBranch, barbers);

  const periodLabel =
    period === 'today'
      ? 'Today (Live Floor)'
      : period === 'month'
      ? 'This Month (October 2026)'
      : 'Year to Date (12 Months)';

  const maxMonthlyTotal = Math.max(
    ...REVENUE_12_MONTHS.map((m) =>
      selectedBranch === 'all'
        ? m['setia-prima'] + m['setia-taipan'] + m['setia-indah']
        : m[selectedBranch]
    ),
    1
  );

  // Service Mix breakdown
  const serviceMix = [
    { service: SERVICES[0], sharePct: 34, countFactor: 0.34 },
    { service: SERVICES[1], sharePct: 24, countFactor: 0.24 },
    { service: SERVICES[4], sharePct: 16, countFactor: 0.16 },
    { service: SERVICES[2], sharePct: 12, countFactor: 0.12 },
    { service: SERVICES[3], sharePct: 8, countFactor: 0.08 },
    { service: SERVICES[5], sharePct: 6, countFactor: 0.06 },
  ];

  const branchOptions = [
    { value: 'all' as BranchId, label: 'All Branches' },
    ...BRANCHES.map((b) => ({ value: b.id as BranchId, label: b.shortName })),
  ];

  return (
    <div className="space-y-6">
      {/* Header & Period / Branch Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Financial Reports & Multi-Year Grids
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Day, month, and year-to-date performance across Setia Prima, Setia Taipan, and Setia Indah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Segmented<ReportPeriod>
            ariaLabel="Select report time period"
            value={period}
            onChange={setPeriod}
            options={[
              { value: 'today', label: 'Today' },
              { value: 'month', label: 'This Month' },
              { value: 'ytd', label: 'Year to Date' },
            ]}
          />
          <Segmented<BranchId>
            ariaLabel="Filter reports by branch"
            value={selectedBranch}
            onChange={onSelectBranch}
            options={branchOptions}
          />
        </div>
      </div>

      {/* Headline Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#111724] border border-slate-800/80">
          <p className="text-xs font-medium text-slate-400">
            Gross Revenue · {periodLabel}
          </p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white">
            {formatRM(summary.revenue)}
          </p>
          <p className="mt-2 pt-2 border-t border-slate-800/70 text-xs font-mono tabular-nums text-amber-400">
            {summary.targetPct}% of {formatRM(summary.target)} target
          </p>
        </div>

        <div className="p-5 rounded-xl bg-[#111724] border border-slate-800/80">
          <p className="text-xs font-medium text-slate-400">Completed Tickets</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white">
            {summary.tickets.toLocaleString()}
          </p>
          <p className="mt-2 pt-2 border-t border-slate-800/70 text-xs font-mono tabular-nums text-slate-400">
            Verified POS checkouts
          </p>
        </div>

        <div className="p-5 rounded-xl bg-[#111724] border border-slate-800/80">
          <p className="text-xs font-medium text-slate-400">Average Ticket Value</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white">
            {formatRM(summary.avgTicket)}
          </p>
          <p className="mt-2 pt-2 border-t border-slate-800/70 text-xs font-mono tabular-nums text-emerald-400">
            +{summary.growthPct}% YoY growth
          </p>
        </div>

        <div className="p-5 rounded-xl bg-[#111724] border border-slate-800/80">
          <p className="text-xs font-medium text-slate-400">Active Scope</p>
          <p className="mt-1.5 text-xl sm:text-2xl font-bold text-white truncate">
            {selectedBranch === 'all'
              ? 'All 3 Setia Shops'
              : BRANCHES.find((b) => b.id === selectedBranch)?.shortName}
          </p>
          <p className="mt-2 pt-2 border-t border-slate-800/70 text-xs font-mono tabular-nums text-slate-400">
            {barbers.length} active barbers (2 per shop)
          </p>
        </div>
      </section>

      {/* 12-Month Stacked Bar Chart by Shop */}
      <section className="p-6 rounded-xl bg-[#111724] border border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
          <div>
            <h2 className="text-base font-bold text-white">
              12-Month Revenue Trajectory (Split by Shop)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Monthly gross takings across Setia Prima, Setia Taipan, and Setia Indah
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" />
              <span>Setia Prima</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-sky-500 inline-block" />
              <span>Setia Taipan</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
              <span>Setia Indah</span>
            </span>
          </div>
        </div>

        <div className="mt-6">
          <div className="h-56 flex items-end gap-2 sm:gap-3 pt-6 pb-2 border-b border-slate-800">
            {REVENUE_12_MONTHS.map((m) => {
              const total =
                selectedBranch === 'all'
                  ? m['setia-prima'] + m['setia-taipan'] + m['setia-indah']
                  : m[selectedBranch];
              const hPct = Math.max(Math.round((total / maxMonthlyTotal) * 100), 10);

              const pPct = Math.round((m['setia-prima'] / total) * 100);
              const tPct = Math.round((m['setia-taipan'] / total) * 100);
              const iPct = Math.max(100 - pPct - tPct, 0);

              return (
                <div
                  key={m.label}
                  className="flex-1 flex flex-col items-center justify-end h-full group"
                >
                  <span className="mb-1.5 text-[10px] font-mono tabular-nums text-slate-400 group-hover:text-white">
                    {Math.round(total / 1000)}k
                  </span>
                  {selectedBranch === 'all' ? (
                    <div
                      style={{ height: `${hPct}%` }}
                      className="w-full max-w-[42px] rounded-t-md overflow-hidden flex flex-col justify-end"
                      title={`${m.label}: ${formatRM(total)}`}
                    >
                      <div style={{ height: `${iPct}%` }} className="bg-emerald-500 w-full" />
                      <div style={{ height: `${tPct}%` }} className="bg-sky-500 w-full" />
                      <div style={{ height: `${pPct}%` }} className="bg-amber-500 w-full" />
                    </div>
                  ) : (
                    <div
                      style={{ height: `${hPct}%` }}
                      className={`w-full max-w-[42px] rounded-t-md ${
                        selectedBranch === 'setia-prima'
                          ? 'bg-amber-500'
                          : selectedBranch === 'setia-taipan'
                          ? 'bg-sky-500'
                          : 'bg-emerald-500'
                      }`}
                      title={`${m.label}: ${formatRM(total)}`}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-2 sm:gap-3 pt-2.5">
            {REVENUE_12_MONTHS.map((m) => (
              <div
                key={m.label}
                className="flex-1 text-center text-xs font-mono tabular-nums text-slate-400"
              >
                {m.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shop Scoreboard Table */}
      <section className="p-6 rounded-xl bg-[#111724] border border-slate-800/80">
        <div className="pb-4 border-b border-slate-800/80">
          <h2 className="text-base font-bold text-white">
            Shop Scoreboard — {periodLabel}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Side-by-side branch comparison of revenue, tickets, average ticket, YoY growth, and target progress
          </p>
        </div>

        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400">
                <th className="py-3 pr-3">Branch</th>
                <th className="py-3 px-3">Manager</th>
                <th className="py-3 px-3 text-right">Revenue</th>
                <th className="py-3 px-3 text-right">Tickets</th>
                <th className="py-3 px-3 text-right">Avg Ticket</th>
                <th className="py-3 px-3 text-right">YoY Growth</th>
                <th className="py-3 pl-3 text-right">Target Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {summary.byBranch.map((b) => (
                <tr
                  key={b.branchId}
                  onClick={() =>
                    onSelectBranch(selectedBranch === b.branchId ? 'all' : b.branchId)
                  }
                  className={`cursor-pointer transition-colors ${
                    selectedBranch === b.branchId
                      ? 'bg-slate-800/60'
                      : 'hover:bg-slate-800/30'
                  }`}
                >
                  <td className="py-3.5 pr-3 font-semibold text-white whitespace-nowrap">
                    {b.shortName}
                    <span className="text-slate-400 font-normal ml-2 font-mono tabular-nums">
                      ({b.sharePct}% share)
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-slate-300 whitespace-nowrap">
                    {b.manager}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums font-bold text-white whitespace-nowrap">
                    {formatRM(b.revenue)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                    {b.tickets.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                    {formatRM(b.avgTicket)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-emerald-400 font-semibold whitespace-nowrap">
                    +{b.growthPct}%
                  </td>
                  <td className="py-3.5 pl-3 text-right font-mono tabular-nums whitespace-nowrap">
                    <span className="font-semibold text-amber-400">{b.targetPct}%</span>
                    <span className="text-slate-500"> of {formatRM(b.target)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* What Sells (Service Mix) + Busiest Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Service Mix */}
        <div className="p-6 rounded-xl bg-[#111724] border border-slate-800/80">
          <h2 className="text-base font-bold text-white">What Sells (Service Mix)</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Share of total revenue and ticket volume for {periodLabel}
          </p>

          <div className="mt-4 space-y-3.5">
            {serviceMix.map((item) => {
              const estRevenue = Math.round((summary.revenue * item.sharePct) / 100);
              const estTickets = Math.max(Math.round(summary.tickets * item.countFactor), 1);
              return (
                <div key={item.service.id}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white truncate">
                      {item.service.name}{' '}
                      <span className="text-slate-400 font-mono">
                        (RM {item.service.price})
                      </span>
                    </span>
                    <span className="font-mono tabular-nums text-slate-200 shrink-0 ml-2">
                      {formatRM(estRevenue)} · {estTickets.toLocaleString()} cuts ({item.sharePct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${item.sharePct * 2.5}%` }}
                      className="h-full bg-amber-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Busiest Hours & How Clients Pay */}
        <div className="p-6 rounded-xl bg-[#111724] border border-slate-800/80 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-white">Busiest Chair Hours</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Average chair occupancy across operating hours (10:00 – 22:00)
            </p>

            <div className="mt-4 space-y-3">
              {BUSIEST_HOURS.map((slot) => {
                const util = slot.utilizationPct[selectedBranch];
                const avgT = slot.avgTickets[selectedBranch];
                return (
                  <div key={slot.hour}>
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                      <span className="text-slate-200">{slot.hour}</span>
                      <span className="text-slate-300">
                        <strong className="text-white">{util}%</strong> chair occupancy · ~{avgT} tickets
                      </span>
                    </div>
                    <div className="mt-1.5 w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        style={{ width: `${util}%` }}
                        className={`h-full ${
                          util >= 90
                            ? 'bg-amber-500'
                            : util >= 75
                            ? 'bg-sky-500'
                            : 'bg-emerald-500'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 font-mono tabular-nums">
            <span>How Clients Pay:</span>
            <span className="text-slate-200">
              QR Pay 58% · Card 24% · Cash 18%
            </span>
          </div>
        </div>
      </div>

      {/* Year-by-Year Multi-Branch Grid (2023 - 2026) */}
      <section className="p-6 rounded-xl bg-[#111724] border border-slate-800/80">
        <div className="pb-4 border-b border-slate-800/80">
          <h2 className="text-base font-bold text-white">
            Year-by-Year Financial Grid (2023 – 2026)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Annual revenue and total tickets by branch across all 3 Setia Alam locations
          </p>
        </div>

        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400">
                <th className="py-3 pr-3">Financial Year</th>
                <th className="py-3 px-3 text-right">Setia Prima</th>
                <th className="py-3 px-3 text-right">Setia Taipan</th>
                <th className="py-3 px-3 text-right">Setia Indah</th>
                <th className="py-3 px-3 text-right">Total Tickets</th>
                <th className="py-3 px-3 text-right">Group Total (RM)</th>
                <th className="py-3 pl-3 text-right">YoY Growth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs font-mono tabular-nums">
              {YEAR_BY_YEAR_GRID.map((row) => {
                const groupTotal =
                  row['setia-prima'] + row['setia-taipan'] + row['setia-indah'];
                const totalTickets =
                  row.tickets['setia-prima'] +
                  row.tickets['setia-taipan'] +
                  row.tickets['setia-indah'];
                return (
                  <tr key={row.year} className="hover:bg-slate-800/35 transition-colors">
                    <td className="py-3.5 pr-3 font-bold text-white">
                      FY {row.year} {row.year === 2026 ? '(Annualized)' : ''}
                    </td>
                    <td className="py-3.5 px-3 text-right text-amber-300">
                      {formatRM(row['setia-prima'])}
                    </td>
                    <td className="py-3.5 px-3 text-right text-sky-300">
                      {formatRM(row['setia-taipan'])}
                    </td>
                    <td className="py-3.5 px-3 text-right text-emerald-300">
                      {formatRM(row['setia-indah'])}
                    </td>
                    <td className="py-3.5 px-3 text-right text-slate-300">
                      {totalTickets.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-white">
                      {formatRM(groupTotal)}
                    </td>
                    <td className="py-3.5 pl-3 text-right text-emerald-400 font-semibold">
                      +{row.yoyGrowth[selectedBranch]}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
