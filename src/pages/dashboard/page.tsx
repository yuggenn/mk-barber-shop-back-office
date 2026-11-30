import { Segmented } from '../../components/base/Segmented';
import { BRANCHES, BranchId } from '../../mocks/branches';
import { Barber } from '../../mocks/barbers';
import { TicketTransaction } from '../../mocks/transactions';
import { computeDashboardKpis } from '../../lib/analytics';
import { formatRM } from '../../lib/chartColors';
import { KpiRow } from './components/KpiRow';
import { SalesTrend } from './components/SalesTrend';
import { BranchPulse } from './components/BranchPulse';
import { ThreeShopGridGraph } from './components/ThreeShopGridGraph';
import { TeamOnFloor } from './components/TeamOnFloor';
import { LatestTickets } from './components/LatestTickets';
import { NavTab } from '../../components/feature/AppShell';

interface DashboardPageProps {
  selectedBranch: BranchId;
  onSelectBranch: (branch: BranchId) => void;
  barbers: Barber[];
  transactions: TicketTransaction[];
  onNavigateTab: (tab: NavTab) => void;
  onOpenRecordSale: () => void;
}

export function DashboardPage({
  selectedBranch,
  onSelectBranch,
  barbers,
  transactions,
  onNavigateTab,
  onOpenRecordSale,
}: DashboardPageProps) {
  const kpis = computeDashboardKpis(selectedBranch, barbers, transactions);

  const filteredBarbers =
    selectedBranch === 'all'
      ? barbers
      : barbers.filter((b) => b.branchId === selectedBranch);

  const filteredTransactions =
    selectedBranch === 'all'
      ? transactions
      : transactions.filter((t) => t.branchId === selectedBranch);

  const branchTabs = [
    { value: 'all' as BranchId, label: 'All Branches' },
    ...BRANCHES.map((b) => ({
      value: b.id as BranchId,
      label: b.shortName,
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Top Executive Header & Branch Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Executive Command Overview
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Live multi-branch sales, active barber chairs, and daily targets across Setia Prima, Setia Taipan, and Setia Indah.
          </p>
        </div>

        <Segmented<BranchId>
          ariaLabel="Select branch filter"
          value={selectedBranch}
          onChange={onSelectBranch}
          options={branchTabs}
        />
      </div>

      {/* 4 KPI Cards */}
      <KpiRow kpis={kpis} />

      {/* Revenue Trend + Split by Shop */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SalesTrend selectedBranch={selectedBranch} />
        </div>
        <div>
          <BranchPulse
            selectedBranch={selectedBranch}
            onSelectBranch={onSelectBranch}
            barbers={barbers}
          />
        </div>
      </div>

      {/* 3-Shop Multi-Line Grid Graph (Increase vs Decrease) */}
      <ThreeShopGridGraph
        selectedBranch={selectedBranch}
        onSelectBranch={onSelectBranch}
      />

      {/* Team on Floor + Latest Tickets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <TeamOnFloor
            barbers={filteredBarbers}
            onNavigateBarbers={() => onNavigateTab('barbers')}
          />
        </div>
        <div className="lg:col-span-7">
          <LatestTickets
            transactions={filteredTransactions}
            onViewAllSales={() => onNavigateTab('sales')}
          />
        </div>
      </div>

      {/* Shop Scoreboard & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-6 rounded-xl bg-[#111724] border border-slate-800/80">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
            <div>
              <h2 className="text-base font-bold text-white">Branch Scoreboard Today</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Direct comparison of Setia Prima, Setia Taipan, and Setia Indah
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('reports')}
              className="text-xs font-semibold text-amber-400 hover:underline cursor-pointer"
            >
              Day / Month / Year Reports
            </button>
          </div>

          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400">
                  <th className="py-2.5 pr-3">Branch</th>
                  <th className="py-2.5 px-3">Manager</th>
                  <th className="py-2.5 px-3">Hours</th>
                  <th className="py-2.5 px-3 text-right">Chairs Busy</th>
                  <th className="py-2.5 px-3 text-right">Sales vs Target</th>
                  <th className="py-2.5 pl-3 text-right">Achievement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {BRANCHES.map((branch) => {
                  const shopBarbers = barbers.filter((b) => b.branchId === branch.id);
                  const rev = shopBarbers.reduce(
                    (s, b) => s + b.takingsToday + b.tipsToday,
                    0
                  );
                  const busy = shopBarbers.filter((b) => b.status === 'in-chair').length;
                  const pct = Math.round((rev / branch.dailyTarget) * 100);
                  const isFiltered = selectedBranch === branch.id;

                  return (
                    <tr
                      key={branch.id}
                      onClick={() =>
                        onSelectBranch(selectedBranch === branch.id ? 'all' : branch.id)
                      }
                      className={`transition-colors cursor-pointer ${
                        isFiltered ? 'bg-slate-800/60' : 'hover:bg-slate-800/30'
                      }`}
                    >
                      <td className="py-3.5 pr-3 font-semibold text-white whitespace-nowrap">
                        {branch.shortName}
                      </td>
                      <td className="py-3.5 px-3 text-slate-300 whitespace-nowrap">
                        {branch.manager}
                      </td>
                      <td className="py-3.5 px-3 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                        {branch.hours}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                        {busy} / {branch.totalChairs}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <span className="font-semibold text-white">{formatRM(rev)}</span>
                        <span className="text-slate-500"> / {formatRM(branch.dailyTarget)}</span>
                      </td>
                      <td className="py-3.5 pl-3 text-right font-mono tabular-nums font-semibold text-amber-400 whitespace-nowrap">
                        {pct}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Boss Quick Actions */}
        <div className="lg:col-span-4 p-6 rounded-xl bg-[#111724] border border-slate-800/80 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-white">Back-Office Quick Actions</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Direct controls for daily branch operations
            </p>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={onOpenRecordSale}
                className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm transition-colors text-left flex items-center justify-between cursor-pointer"
              >
                <span>Record Walk-In / POS Ticket</span>
                <span className="font-mono text-xs">+ New</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('barbers')}
                className="w-full py-2.5 px-4 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-100 font-medium text-xs sm:text-sm transition-colors text-left flex items-center justify-between cursor-pointer border border-slate-700/70"
              >
                <span>Add / Delete Barbers & Rota</span>
                <span className="text-slate-400">{barbers.length} Barbers</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('reports')}
                className="w-full py-2.5 px-4 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-100 font-medium text-xs sm:text-sm transition-colors text-left flex items-center justify-between cursor-pointer border border-slate-700/70"
              >
                <span>Inspect Day / Month / YTD Grids</span>
                <span className="text-slate-400">Reports</span>
              </button>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800/80 text-xs text-slate-400 flex items-center justify-between font-mono tabular-nums">
            <span>Active Branches</span>
            <span className="text-slate-200">3 / 3 Online ({barbers.length} Barbers)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
