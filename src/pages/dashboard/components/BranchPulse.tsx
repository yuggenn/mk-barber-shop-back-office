import { BRANCHES, BranchId, ShopId } from '../../../mocks/branches';
import { Barber } from '../../../mocks/barbers';
import { formatRM, BRANCH_COLORS } from '../../../lib/chartColors';

interface BranchPulseProps {
  selectedBranch: BranchId;
  onSelectBranch: (branch: BranchId) => void;
  barbers: Barber[];
}

export function BranchPulse({
  selectedBranch,
  onSelectBranch,
  barbers,
}: BranchPulseProps) {
  const branchTotals = BRANCHES.map((branch) => {
    const shopBarbers = barbers.filter((b) => b.branchId === branch.id);
    const revenue = shopBarbers.reduce((s, b) => s + b.takingsToday + b.tipsToday, 0);
    const cuts = shopBarbers.reduce((s, b) => s + b.cutsToday, 0);
    const inChair = shopBarbers.filter((b) => b.status === 'in-chair').length;
    const targetPct = Math.round((revenue / branch.dailyTarget) * 100);
    return {
      ...branch,
      revenue,
      cuts,
      inChair,
      targetPct,
    };
  });

  const grandTotal = branchTotals.reduce((s, b) => s + b.revenue, 0);

  return (
    <div className="p-6 rounded-xl bg-[#111724] border border-slate-800/80 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
        <div>
          <h2 className="text-base font-bold text-white">Split by Shop</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Click any branch to filter the entire dashboard
          </p>
        </div>
        {selectedBranch !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectBranch('all')}
            className="text-xs font-medium text-amber-400 hover:underline cursor-pointer whitespace-nowrap"
          >
            Reset filter
          </button>
        )}
      </div>

      <div className="divide-y divide-slate-800/80 my-2">
        {branchTotals.map((shop) => {
          const isSelected = selectedBranch === shop.id;
          const sharePct = grandTotal > 0 ? Math.round((shop.revenue / grandTotal) * 100) : 0;
          const colorCfg = BRANCH_COLORS[shop.id as ShopId];

          return (
            <button
              key={shop.id}
              type="button"
              onClick={() =>
                onSelectBranch(selectedBranch === shop.id ? 'all' : shop.id)
              }
              className={`w-full text-left py-4 px-3 -mx-3 rounded-lg transition-colors cursor-pointer block ${
                isSelected ? 'bg-slate-800/70' : 'hover:bg-slate-800/35'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 truncate">
                  <span className="text-sm font-bold text-white">{shop.shortName}</span>
                  <span className="text-xs text-slate-400 ml-2 font-mono tabular-nums">
                    {sharePct}% · {shop.cuts} cuts
                  </span>
                </div>
                <span className="text-sm font-bold font-mono tabular-nums text-white whitespace-nowrap shrink-0">
                  {formatRM(shop.revenue)}
                </span>
              </div>

              {/* Progress bar */}
              <div className="mt-2.5 w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  style={{ width: `${Math.min(shop.targetPct, 100)}%` }}
                  className={`h-full ${colorCfg.bg}`}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-xs text-slate-400 font-mono tabular-nums">
                <span>
                  {shop.targetPct}% of {formatRM(shop.dailyTarget)} daily target
                </span>
                <span>
                  Chairs busy: {shop.inChair}/{shop.totalChairs}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
        <span>Combined All-Branch Today</span>
        <span className="font-mono tabular-nums font-bold text-white">
          {formatRM(grandTotal)}
        </span>
      </div>
    </div>
  );
}
