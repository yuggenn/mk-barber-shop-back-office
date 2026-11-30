import { Barber, BarberStatus } from '../../../mocks/barbers';
import { BRANCH_MAP } from '../../../mocks/branches';
import { formatRM } from '../../../lib/chartColors';

interface TeamOnFloorProps {
  barbers: Barber[];
  onNavigateBarbers: () => void;
}

const STATUS_LABELS: Record<BarberStatus, { text: string; colorClass: string }> = {
  'in-chair': { text: 'In the Chair', colorClass: 'text-emerald-400' },
  available: { text: 'Available', colorClass: 'text-sky-400' },
  'on-break': { text: 'On Break', colorClass: 'text-amber-400' },
  off: { text: 'Off Shift', colorClass: 'text-slate-500' },
};

export function TeamOnFloor({ barbers, onNavigateBarbers }: TeamOnFloorProps) {
  const inChairCount = barbers.filter((b) => b.status === 'in-chair').length;
  const availableCount = barbers.filter((b) => b.status === 'available').length;

  return (
    <div className="p-6 rounded-xl bg-[#111724] border border-slate-800/80">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
        <div>
          <h2 className="text-base font-bold text-white">Who’s Cutting Where (Live Floor)</h2>
          <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
            {inChairCount} in the chair · {availableCount} ready for walk-ins · {barbers.length} staff listed
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigateBarbers}
          className="text-xs font-semibold text-amber-400 hover:underline cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          Manage Barbers & Weekly Rota
        </button>
      </div>

      <div className="divide-y divide-slate-800/70">
        {barbers.map((barber) => {
          const statusMeta = STATUS_LABELS[barber.status];
          const branch = BRANCH_MAP[barber.branchId];
          return (
            <div
              key={barber.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-semibold text-white">{barber.name}</span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="text-xs text-slate-300">{branch.shortName}</span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    Chair #{barber.chairNumber}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  <span className={`font-medium ${statusMeta.colorClass}`}>
                    {statusMeta.text}
                  </span>
                  {barber.status === 'in-chair' && barber.currentClient && (
                    <span>
                      {' '}
                      · Cutting <strong className="text-slate-200 font-medium">{barber.currentClient}</strong> ({barber.currentService})
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono tabular-nums shrink-0">
                <span className="text-slate-400">
                  <strong className="text-slate-200">{barber.cutsToday}</strong> cuts
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="font-semibold text-white">
                  {formatRM(barber.takingsToday + barber.tipsToday)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
