import { TicketTransaction } from '../../../mocks/transactions';
import { formatRM } from '../../../lib/chartColors';

interface LatestTicketsProps {
  transactions: TicketTransaction[];
  onViewAllSales: () => void;
}

export function LatestTickets({ transactions, onViewAllSales }: LatestTicketsProps) {
  const recent = transactions.slice(0, 7);

  return (
    <div className="p-6 rounded-xl bg-[#111724] border border-slate-800/80 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
        <div>
          <h2 className="text-base font-bold text-white">Latest Tickets</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time POS completions across selected branches
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAllSales}
          className="text-xs font-semibold text-amber-400 hover:underline cursor-pointer whitespace-nowrap"
        >
          Full Ticket Ledger ({transactions.length})
        </button>
      </div>

      <div className="overflow-x-auto mt-2">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400">
              <th className="py-2.5 pr-3">Time</th>
              <th className="py-2.5 px-3">Client</th>
              <th className="py-2.5 px-3">Service</th>
              <th className="py-2.5 px-3">Barber · Branch</th>
              <th className="py-2.5 pl-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {recent.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-800/35 transition-colors">
                <td className="py-3 pr-3 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                  {tx.time}
                </td>
                <td className="py-3 px-3 font-medium text-white whitespace-nowrap">
                  {tx.clientName}
                </td>
                <td className="py-3 px-3 text-slate-300 max-w-[190px] truncate">
                  {tx.serviceName}
                </td>
                <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                  <span className="text-slate-200">{tx.barberName}</span>
                  <span className="mx-1.5 text-slate-600" aria-hidden="true">·</span>
                  <span>{tx.branchName}</span>
                </td>
                <td className="py-3 pl-3 text-right font-mono tabular-nums font-semibold text-white whitespace-nowrap">
                  {formatRM(tx.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
