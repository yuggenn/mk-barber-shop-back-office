import { useState } from 'react';
import { Search, Plus, RotateCcw } from 'lucide-react';
import { Segmented } from '../../components/base/Segmented';
import { BRANCHES, BranchId } from '../../mocks/branches';
import { Barber } from '../../mocks/barbers';
import { TicketTransaction, PaymentMethod } from '../../mocks/transactions';
import { filterTransactions } from '../../lib/analytics';
import { formatRM } from '../../lib/chartColors';

interface SalesPageProps {
  selectedBranch: BranchId;
  onSelectBranch: (branch: BranchId) => void;
  barbers: Barber[];
  transactions: TicketTransaction[];
  onOpenRecordSale: () => void;
}

export function SalesPage({
  selectedBranch,
  onSelectBranch,
  barbers,
  transactions,
  onOpenRecordSale,
}: SalesPageProps) {
  const [selectedBarberId, setSelectedBarberId] = useState<string>('ALL');
  const [selectedPayment, setSelectedPayment] = useState<'ALL' | PaymentMethod>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const availableBarbers =
    selectedBranch === 'all'
      ? barbers
      : barbers.filter((b) => b.branchId === selectedBranch);

  const filteredTx = filterTransactions(transactions, {
    branchId: selectedBranch,
    barberId: selectedBarberId,
    paymentMethod: selectedPayment,
    searchQuery,
  });

  const filteredRevenue = filteredTx.reduce((s, t) => s + t.total, 0);
  const filteredTips = filteredTx.reduce((s, t) => s + t.tip, 0);
  const filteredAvg = filteredTx.length > 0 ? Math.round(filteredRevenue / filteredTx.length) : 0;

  // Dynamic Payment Mix based on filtered tickets
  const paymentMethods: PaymentMethod[] = ['QR Pay', 'Cash', 'Card'];
  const paymentBreakdown = paymentMethods.map((method) => {
    const matching = filteredTx.filter((t) => t.paymentMethod === method);
    const sum = matching.reduce((s, t) => s + t.total, 0);
    const pct = filteredRevenue > 0 ? Math.round((sum / filteredRevenue) * 100) : 0;
    return {
      method,
      count: matching.length,
      sum,
      pct,
    };
  });

  // Dynamic Top Barbers based on filtered tickets
  const barberTotalsMap = new Map<string, { name: string; branchName: string; count: number; total: number }>();
  for (const tx of filteredTx) {
    const existing = barberTotalsMap.get(tx.barberId);
    if (existing) {
      existing.count += 1;
      existing.total += tx.total;
    } else {
      barberTotalsMap.set(tx.barberId, {
        name: tx.barberName,
        branchName: tx.branchName,
        count: 1,
        total: tx.total,
      });
    }
  }
  const topBarbersInFilter = Array.from(barberTotalsMap.values()).sort((a, b) => b.total - a.total);

  const branchOptions = [
    { value: 'all' as BranchId, label: 'All Branches' },
    ...BRANCHES.map((b) => ({ value: b.id as BranchId, label: b.shortName })),
  ];

  const resetAllFilters = () => {
    onSelectBranch('all');
    setSelectedBarberId('ALL');
    setSelectedPayment('ALL');
    setSearchQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Sales & POS Tickets
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Filterable ticket ledger, payment mix, and barber rankings across Setia Prima, Setia Taipan, and Setia Indah.
          </p>
        </div>

        <Segmented<BranchId>
          ariaLabel="Filter tickets by branch"
          value={selectedBranch}
          onChange={(val) => {
            onSelectBranch(val);
            setSelectedBarberId('ALL');
          }}
          options={branchOptions}
        />
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-xl bg-[#111724] border border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        {/* Search Input */}
        <div className="lg:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Search tickets by client, ticket number, barber, or service"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search client, #MK ticket, service, or barber..."
            className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-[#0B0F17] border border-slate-700/80 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Barber Dropdown */}
        <div className="lg:col-span-3">
          <select
            aria-label="Filter by barber"
            value={selectedBarberId}
            onChange={(e) => setSelectedBarberId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700/80 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Barbers ({availableBarbers.length})</option>
            {availableBarbers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        {/* Payment Method Filter */}
        <div className="lg:col-span-2">
          <select
            aria-label="Filter by payment type"
            value={selectedPayment}
            onChange={(e) => setSelectedPayment(e.target.value as 'ALL' | PaymentMethod)}
            className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700/80 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Payments</option>
            <option value="QR Pay">QR Pay</option>
            <option value="Cash">Cash</option>
            <option value="Card">Card</option>
          </select>
        </div>

        {/* Record Sale / Reset */}
        <div className="lg:col-span-2 flex items-center justify-end gap-2">
          {(selectedBranch !== 'all' ||
            selectedBarberId !== 'ALL' ||
            selectedPayment !== 'ALL' ||
            searchQuery !== '') && (
            <button
              type="button"
              onClick={resetAllFilters}
              aria-label="Reset ticket filters"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
              title="Reset all filters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenRecordSale}
            className="w-full px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Ticket</span>
          </button>
        </div>
      </div>

      {/* Main Content Split: Ticket Table + Reactive Side Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Ticket Ledger Table */}
        <div className="lg:col-span-8 p-6 rounded-xl bg-[#111724] border border-slate-800/80">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
            <div>
              <h2 className="text-base font-bold text-white">
                Ticket Ledger ({filteredTx.length})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
                Filtered Total: <strong className="text-white">{formatRM(filteredRevenue)}</strong> · Avg Ticket: <strong className="text-white">{formatRM(filteredAvg)}</strong> · Tips: <strong className="text-amber-400">{formatRM(filteredTips)}</strong>
              </p>
            </div>
          </div>

          {filteredTx.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold text-slate-200">
                No tickets match your current filter
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Try clearing the search query or switching branch / payment filters.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-4 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto mt-2">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400">
                    <th className="py-2.5 pr-2">Ticket · Time</th>
                    <th className="py-2.5 px-2">Client</th>
                    <th className="py-2.5 px-2">Service</th>
                    <th className="py-2.5 px-2">Barber · Shop</th>
                    <th className="py-2.5 px-2">Payment</th>
                    <th className="py-2.5 pl-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filteredTx.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-800/35 transition-colors">
                      <td className="py-2.5 pr-2 font-mono tabular-nums whitespace-nowrap">
                        <span className="text-amber-400 font-semibold">{tx.ticketNo}</span>
                        <span className="text-slate-600 mx-1" aria-hidden="true">·</span>
                        <span className="text-slate-400">{tx.time}</span>
                      </td>
                      <td className="py-2.5 px-2 font-medium text-white max-w-[115px] truncate">
                        {tx.clientName}
                      </td>
                      <td className="py-2.5 px-2 text-slate-300 max-w-[135px] truncate">
                        {tx.serviceName}
                      </td>
                      <td className="py-2.5 px-2 text-slate-300 max-w-[140px] truncate">
                        <span>{tx.barberName}</span>
                        <span className="text-slate-600 mx-1" aria-hidden="true">·</span>
                        <span className="text-slate-400">{tx.branchName}</span>
                      </td>
                      <td className="py-2.5 px-2 text-slate-300 whitespace-nowrap">
                        {tx.paymentMethod}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono tabular-nums whitespace-nowrap">
                        <span className="font-semibold text-white">{formatRM(tx.total)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Reactive Side Panels: Payment Mix & Top Barbers */}
        <div className="lg:col-span-4 space-y-6">
          {/* Payment Mix Panel */}
          <div className="p-6 rounded-xl bg-[#111724] border border-slate-800/80">
            <h2 className="text-base font-bold text-white">Payment Mix</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Reacts to active branch & search filters
            </p>

            <div className="mt-4 space-y-4">
              {paymentBreakdown.map((item) => (
                <div key={item.method}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">
                      {item.method}{' '}
                      <span className="text-slate-400 font-mono tabular-nums">
                        ({item.count} tickets)
                      </span>
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-white">
                      {formatRM(item.sum)} · {item.pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${item.pct}%` }}
                      className={`h-full ${
                        item.method === 'QR Pay'
                          ? 'bg-amber-500'
                          : item.method === 'Card'
                          ? 'bg-sky-500'
                          : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Barbers in Filter Panel */}
          <div className="p-6 rounded-xl bg-[#111724] border border-slate-800/80">
            <h2 className="text-base font-bold text-white">Top Barbers (Filtered Ledger)</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Ranked by ticket takings in current view
            </p>

            <div className="mt-4 divide-y divide-slate-800/70">
              {topBarbersInFilter.slice(0, 6).map((b, idx) => (
                <div key={b.name} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="min-w-0">
                    <span className="font-mono text-slate-400 mr-2">0{idx + 1}.</span>
                    <span className="font-semibold text-white">{b.name}</span>
                    <span className="text-slate-600 mx-1.5" aria-hidden="true">·</span>
                    <span className="text-slate-400">{b.branchName}</span>
                  </div>
                  <div className="font-mono tabular-nums shrink-0">
                    <span className="text-slate-400 mr-2">{b.count} cuts</span>
                    <span className="font-semibold text-amber-400">{formatRM(b.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
