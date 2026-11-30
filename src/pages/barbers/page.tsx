import React, { useState } from 'react';
import { RefreshCw, Plus, Trash2, X } from 'lucide-react';
import { Segmented } from '../../components/base/Segmented';
import { BRANCHES, BranchId, BRANCH_MAP, ShopId } from '../../mocks/branches';
import {
  Barber,
  BarberStatus,
  DAYS_OF_WEEK,
  DayOfWeek,
  ShiftCode,
} from '../../mocks/barbers';
import { NewBarberInput, validateNewBarberInput } from '../../lib/analytics';
import { formatRM } from '../../lib/chartColors';

interface BarbersPageProps {
  selectedBranch: BranchId;
  onSelectBranch: (branch: BranchId) => void;
  barbers: Barber[];
  onToggleBarberStatus: (barberId: string) => void;
  onCycleShift: (barberId: string, day: DayOfWeek) => void;
  onAddBarber: (input: NewBarberInput) => void;
  onDeleteBarber: (barberId: string) => void;
}

const STATUS_DISPLAY: Record<
  BarberStatus,
  { label: string; textClass: string; borderClass: string }
> = {
  'in-chair': {
    label: 'In the Chair',
    textClass: 'text-emerald-400',
    borderClass: 'border-emerald-500/40',
  },
  available: {
    label: 'Available',
    textClass: 'text-sky-400',
    borderClass: 'border-sky-500/40',
  },
  'on-break': {
    label: 'On Break',
    textClass: 'text-amber-400',
    borderClass: 'border-amber-500/40',
  },
  off: {
    label: 'Off Shift',
    textClass: 'text-slate-400',
    borderClass: 'border-slate-700',
  },
};

const SHIFT_STYLES: Record<ShiftCode, string> = {
  '10-7': 'bg-slate-800/90 text-sky-300 border-slate-700',
  '10-10': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  '1-10': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  OFF: 'bg-[#0B0F17] text-slate-500 border-slate-800/80',
};

export function BarbersPage({
  selectedBranch,
  onSelectBranch,
  barbers,
  onToggleBarberStatus,
  onCycleShift,
  onAddBarber,
  onDeleteBarber,
}: BarbersPageProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | BarberStatus>('ALL');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const defaultBranchForAdd: ShopId =
    selectedBranch === 'all' ? 'setia-prima' : selectedBranch;
  const [newName, setNewName] = useState('');
  const [newBranch, setNewBranch] = useState<ShopId>(defaultBranchForAdd);
  const [newRole, setNewRole] = useState<'Master Barber' | 'Senior Barber' | 'Barber'>('Barber');
  const [newChair, setNewChair] = useState<number>(3);
  const [formError, setFormError] = useState<string | null>(null);

  const branchFiltered =
    selectedBranch === 'all'
      ? barbers
      : barbers.filter((b) => b.branchId === selectedBranch);

  const visibleBarbers =
    statusFilter === 'ALL'
      ? branchFiltered
      : branchFiltered.filter((b) => b.status === statusFilter);

  const branchTabs = [
    { value: 'all' as BranchId, label: 'All Branches', count: barbers.length },
    ...BRANCHES.map((b) => ({
      value: b.id as BranchId,
      label: b.shortName,
      count: barbers.filter((barber) => barber.branchId === b.id).length,
    })),
  ];

  const statusTabs: Array<{ value: 'ALL' | BarberStatus; label: string; count: number }> = [
    { value: 'ALL', label: 'All Staff', count: branchFiltered.length },
    {
      value: 'in-chair',
      label: 'In the Chair',
      count: branchFiltered.filter((b) => b.status === 'in-chair').length,
    },
    {
      value: 'available',
      label: 'Available',
      count: branchFiltered.filter((b) => b.status === 'available').length,
    },
    {
      value: 'on-break',
      label: 'On Break',
      count: branchFiltered.filter((b) => b.status === 'on-break').length,
    },
    {
      value: 'off',
      label: 'Off',
      count: branchFiltered.filter((b) => b.status === 'off').length,
    },
  ];

  const handleOpenAddModal = () => {
    const targetBranch = selectedBranch === 'all' ? 'setia-prima' : selectedBranch;
    const countInBranch = barbers.filter((b) => b.branchId === targetBranch).length;
    setNewBranch(targetBranch);
    setNewChair(countInBranch + 1);
    setNewName('');
    setNewRole('Barber');
    setFormError(null);
    setIsAddOpen(true);
  };

  const handleSubmitAddBarber = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: NewBarberInput = {
      name: newName.trim(),
      branchId: newBranch,
      role: newRole,
      chairNumber: Number(newChair),
    };
    const err = validateNewBarberInput(payload);
    if (err) {
      setFormError(err);
      return;
    }
    onAddBarber(payload);
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Branch Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Barbers & Weekly Rota
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            2 Barbers per shop by default — Boss can add or remove barbers and manage live chair status & weekly schedules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Segmented<BranchId>
            ariaLabel="Filter barbers by branch"
            value={selectedBranch}
            onChange={onSelectBranch}
            options={branchTabs}
          />
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Barber</span>
          </button>
        </div>
      </div>

      {/* Live Status Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Segmented<'ALL' | BarberStatus>
          size="sm"
          ariaLabel="Filter barbers by live floor status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={statusTabs}
        />
        <p className="text-xs text-slate-400">
          Adding or removing a barber here automatically updates that shop’s Staff Excel Sheet columns.
        </p>
      </div>

      {/* Barber Cards Grid */}
      <section aria-label="Barber Floor Cards" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visibleBarbers.map((barber) => {
          const shop = BRANCH_MAP[barber.branchId];
          const st = STATUS_DISPLAY[barber.status];

          return (
            <div
              key={barber.id}
              className="p-5 rounded-xl bg-[#111724] border border-slate-800/80 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-white">{barber.name}</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {barber.role} · <span className="text-slate-200">{shop.shortName}</span> · Chair #{barber.chairNumber}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleBarberStatus(barber.id)}
                      aria-label={`Change floor status for ${barber.name}, currently ${st.label}`}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold border bg-[#0B0F17] hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${st.textClass} ${st.borderClass}`}
                    >
                      <span>{st.label}</span>
                      <RefreshCw className="w-3 h-3" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteBarber(barber.id)}
                      aria-label={`Remove barber ${barber.name}`}
                      className="p-1.5 rounded-md border border-slate-800 bg-[#0B0F17] hover:bg-red-950/60 text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                      title={`Remove ${barber.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Active client info if in chair */}
                <div className="mt-3 pt-3 border-t border-slate-800/70 text-xs text-slate-300">
                  {barber.status === 'in-chair' && barber.currentClient ? (
                    <p>
                      Cutting <strong className="text-white">{barber.currentClient}</strong> ·{' '}
                      <span className="text-slate-400">{barber.currentService}</span> (since {barber.startedAt})
                    </p>
                  ) : barber.status === 'available' ? (
                    <p className="text-sky-400">Chair open — ready for next walk-in or booking</p>
                  ) : barber.status === 'on-break' ? (
                    <p className="text-amber-400">On scheduled meal / prayer break</p>
                  ) : (
                    <p className="text-slate-500">Not currently on floor shift</p>
                  )}
                </div>

                {/* Specialties as clean unboxed metadata */}
                <div className="mt-2.5 text-xs text-slate-400">
                  <span>Specialties: </span>
                  <span className="text-slate-300">{barber.specialties.join(' · ')}</span>
                </div>
              </div>

              {/* Metrics Footer */}
              <div className="pt-3 border-t border-slate-800/80 grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                <div>
                  <span className="text-slate-400 block text-[11px]">Cuts Today</span>
                  <span className="font-bold text-white text-sm">{barber.cutsToday}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Takings + Tips</span>
                  <span className="font-bold text-amber-400 text-sm">
                    {formatRM(barber.takingsToday + barber.tipsToday)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[11px]">Client Rating</span>
                  <span className="font-bold text-emerald-400 text-sm">
                    {barber.rating.toFixed(2)} / 5.0
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Weekly Rota Grid */}
      <section className="p-6 rounded-xl bg-[#111724] border border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
          <div>
            <h2 className="text-base font-bold text-white">Weekly Duty Rota (Mon – Sun)</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Click any shift slot to cycle shift code: <span className="font-mono text-slate-200">10-7</span> (Early) · <span className="font-mono text-amber-300">10-10</span> (Full Day) · <span className="font-mono text-emerald-300">1-10</span> (Closing) · <span className="font-mono text-slate-400">OFF</span>
            </p>
          </div>
        </div>

        <div className="overflow-x-auto mt-3">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400">
                <th className="py-3 pr-4">Barber · Branch</th>
                {DAYS_OF_WEEK.map((day) => (
                  <th key={day} className="py-3 px-2 text-center font-mono">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {branchFiltered.map((barber) => {
                const shop = BRANCH_MAP[barber.branchId];
                return (
                  <tr key={barber.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span className="font-semibold text-white">{barber.name}</span>
                      <span className="text-slate-600 mx-1.5" aria-hidden="true">·</span>
                      <span className="text-slate-400">{shop.shortName}</span>
                    </td>
                    {DAYS_OF_WEEK.map((day) => {
                      const code = barber.rota[day];
                      return (
                        <td key={day} className="py-2.5 px-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => onCycleShift(barber.id, day)}
                            aria-label={`Rota shift for ${barber.name} on ${day}: ${code}. Click to cycle shift.`}
                            className={`w-16 py-1.5 rounded-md font-mono tabular-nums text-xs font-semibold border transition-colors cursor-pointer ${SHIFT_STYLES[code]}`}
                          >
                            {code}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Barber Modal */}
      {isAddOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-barber-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-xl bg-[#111724] border border-slate-700 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h2 id="add-barber-title" className="text-base font-bold text-white">
                Add New Barber to Branch
              </h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                aria-label="Close add barber modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitAddBarber} className="p-6 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-950/70 border border-red-800 text-xs text-red-200 font-medium"
                >
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="new-barber-name" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Barber Full Name *
                </label>
                <input
                  id="new-barber-name"
                  type="text"
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g. Faizul Kamal"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label htmlFor="new-barber-branch" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Assign to Shop Branch
                </label>
                <select
                  id="new-barber-branch"
                  value={newBranch}
                  onChange={(e) => {
                    const bId = e.target.value as ShopId;
                    setNewBranch(bId);
                    const count = barbers.filter((b) => b.branchId === bId).length;
                    setNewChair(count + 1);
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-500"
                >
                  {BRANCHES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.shortName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="new-barber-role" className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Role
                  </label>
                  <select
                    id="new-barber-role"
                    value={newRole}
                    onChange={(e) =>
                      setNewRole(e.target.value as 'Master Barber' | 'Senior Barber' | 'Barber')
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Barber">Barber</option>
                    <option value="Senior Barber">Senior Barber</option>
                    <option value="Master Barber">Master Barber</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="new-barber-chair" className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Chair Number
                  </label>
                  <input
                    id="new-barber-chair"
                    type="number"
                    min={1}
                    value={newChair}
                    onChange={(e) => setNewChair(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-sm font-mono text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-xs sm:text-sm font-medium text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm cursor-pointer"
                >
                  Save Barber
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
