import React, { useState, useRef } from 'react';
import {
  Power,
  CheckCircle2,
  Trash2,
  CornerDownLeft,
  LogOut,
  ShieldCheck,
  Sun,
  Moon,
  RotateCcw,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { BRANCH_MAP, ShopId, BRANCHES } from '../../mocks/branches';
import { Barber } from '../../mocks/barbers';
import { TicketTransaction, PaymentMethod } from '../../mocks/transactions';
import {
  computeStaffBranchClosing,
  getRowCash,
  getRowQr,
  NewSaleInput,
} from '../../lib/analytics';
import { formatRM } from '../../lib/chartColors';
import { ThemeMode } from '../../components/feature/AppShell';

export interface ShutDownRecord {
  branchId: ShopId;
  closedAt: string;
  totalCuts: number;
  totalCutSales: number;
  totalTips: number;
  totalCash: number;
  totalQr: number;
  grandTotal: number;
}

interface StaffSheetPageProps {
  branchId: ShopId;
  onChangeBranchForTesting: (branchId: ShopId) => void;
  barbers: Barber[];
  transactions: TicketTransaction[];
  onAddExcelRow: (sale: NewSaleInput) => void;
  onDeleteTransaction: (txId: string) => void;
  shutDownRecord?: ShutDownRecord;
  onConfirmShutDown: (record: ShutDownRecord) => void;
  onReopenDay: (branchId: ShopId) => void;
  onSwitchToBoss: () => void;
  onLogout: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

interface DraftCellState {
  cash: string;
  qr: string;
  tip: string;
}

export function StaffSheetPage({
  branchId,
  onChangeBranchForTesting,
  barbers,
  transactions,
  onAddExcelRow,
  onDeleteTransaction,
  shutDownRecord,
  onConfirmShutDown,
  onReopenDay,
  onSwitchToBoss,
  onLogout,
  theme,
  onToggleTheme,
}: StaffSheetPageProps) {
  const branch = BRANCH_MAP[branchId];
  const closingReport = computeStaffBranchClosing(branchId, barbers, transactions);

  // Per-barber draft input row state: Cash (RM) | QR (RM) | Tip (RM)
  const [drafts, setDrafts] = useState<Record<string, DraftCellState>>({});
  const [rowError, setRowError] = useState<Record<string, string | null>>({});
  const [isShutDownModalOpen, setIsShutDownModalOpen] = useState(false);

  const cashInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const getDraft = (barberId: string): DraftCellState => {
    return drafts[barberId] ?? { cash: '', qr: '', tip: '' };
  };

  const updateDraft = (barberId: string, patch: Partial<DraftCellState>) => {
    setDrafts((prev) => ({
      ...prev,
      [barberId]: { ...getDraft(barberId), ...patch },
    }));
    if (rowError[barberId]) {
      setRowError((prev) => ({ ...prev, [barberId]: null }));
    }
  };

  const handleCommitRow = (barberId: string, barberName: string) => {
    if (shutDownRecord) return;
    const current = getDraft(barberId);
    const parsedCash = current.cash.trim() === '' ? 0 : Number(current.cash);
    const parsedQr = current.qr.trim() === '' ? 0 : Number(current.qr);
    const parsedTip = current.tip.trim() === '' ? 0 : Number(current.tip);

    if (
      Number.isNaN(parsedCash) ||
      Number.isNaN(parsedQr) ||
      parsedCash < 0 ||
      parsedQr < 0 ||
      parsedCash + parsedQr <= 0
    ) {
      setRowError((prev) => ({
        ...prev,
        [barberId]: 'Key in RM amount in Cash or QR then press Enter',
      }));
      cashInputRefs.current[barberId]?.focus();
      return;
    }

    if (Number.isNaN(parsedTip) || parsedTip < 0) {
      setRowError((prev) => ({
        ...prev,
        [barberId]: 'Tip (RM) cannot be negative',
      }));
      return;
    }

    const totalCutPrice = parsedCash + parsedQr;
    const paymentMethod: PaymentMethod = parsedCash >= parsedQr ? 'Cash' : 'QR Pay';

    onAddExcelRow({
      branchId,
      barberId,
      serviceId: 'srv-skin-fade',
      clientName: `Walk-in (${barberName})`,
      price: totalCutPrice,
      cashAmount: parsedCash,
      qrAmount: parsedQr,
      tip: parsedTip,
      paymentMethod,
    });

    // Clear the Excel row and focus right back on the new row's Cash (RM) cell!
    setDrafts((prev) => ({
      ...prev,
      [barberId]: { cash: '', qr: '', tip: '' },
    }));
    setRowError((prev) => ({ ...prev, [barberId]: null }));

    setTimeout(() => {
      cashInputRefs.current[barberId]?.focus();
    }, 10);
  };

  const handleKeyDownInRow = (
    e: React.KeyboardEvent,
    barberId: string,
    barberName: string
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCommitRow(barberId, barberName);
    }
  };

  const handleTriggerShutDown = () => {
    setIsShutDownModalOpen(true);
  };

  const handleFinalizeShutDown = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    
    onConfirmShutDown({
      branchId,
      closedAt: `${hh}:${mm} (10:00 PM Closing)`,
      totalCuts: closingReport.totalCuts,
      totalCutSales: closingReport.totalCutSales,
      totalTips: closingReport.totalTips,
      totalCash: closingReport.totalCash,
      totalQr: closingReport.totalQr,
      grandTotal: closingReport.grandTotal,
    });

    // Automatically generate and download Excel report upon shop closing
    const excelData = transactions
      .filter((tx) => tx.branchId === branchId)
      .map((tx, index) => ({
        "No.": index + 1,
        "Date": tx.saleDate,
        "Time": tx.saleTime,
        "Branch": branch.shortName,
        "Barber": tx.barberName,
        "Service": tx.serviceName,
        "Price (RM)": tx.price,
        "Cash (RM)": tx.cashAmount,
        "QR Pay (RM)": tx.qrAmount,
        "Tip (RM)": tx.tip,
        "Total (RM)": tx.total,
        "Payment Method": tx.paymentMethod
      }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Daily Closing Report");

    const todayStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `MK_Barber_${branch.shortName.replace(/\s+/g, '_')}_Closing_${todayStr}.xlsx`);

    setIsShutDownModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col">
      {/* Top Staff POS Bar */}
      <header className="px-5 py-3.5 bg-[#0E131F] border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight text-white font-display">
                MK BARBER SHOP · {branch.shortName.toUpperCase()}
              </span>
              <span className="text-xs font-mono text-amber-400">
                [STAFF DAILY EXCEL SHEET]
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Fast keyboard entry: Type into <strong className="text-white">Cash (RM)</strong> or <strong className="text-white">QR (RM)</strong> and <strong className="text-white">Tip (RM)</strong>, then press <strong className="text-white">Enter</strong> — no mouse needed!
            </p>
          </div>
        </div>

        {/* Right Controls: Branch Switcher, Theme, Boss View, 10pm Shut Down */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Switch Shop PC Terminal"
            value={branchId}
            onChange={(e) => onChangeBranchForTesting(e.target.value as ShopId)}
            className="px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-xs font-semibold text-white focus:outline-none focus:border-amber-500"
          >
            {BRANCHES.map((b) => {
              const names = barbers
                .filter((barber) => barber.branchId === b.id)
                .map((barber) => barber.name.toUpperCase())
                .join(' & ');
              return (
                <option key={b.id} value={b.id}>
                  Shop PC: {b.shortName} ({names || 'No Barbers'})
                </option>
              );
            })}
          </select>

          <button
            type="button"
            onClick={onToggleTheme}
            className="px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-800 text-xs font-medium text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            {theme === 'peach' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-amber-400" />
                <span>Dark Mode</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Light Mode</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSwitchToBoss}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-400 border border-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Boss Dashboard</span>
          </button>

          <button
            type="button"
            onClick={handleTriggerShutDown}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Power className="w-4 h-4" />
            <span>10:00 PM Shut Down</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Logout to terminal selection"
            className="p-2 rounded-lg bg-[#0B0F17] hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
            title="Switch Account / Lock Screen"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-6">
        {/* If 10:00 PM Shut Down was confirmed, show Official Day Closed Banner */}
        {shutDownRecord && (
          <div className="p-5 rounded-xl bg-[#111724] border-2 border-emerald-500/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-white">
                  {branch.shortName} — 10:00 PM Daily Shut Down Completed ({shutDownRecord.closedAt})
                </h2>
                <p className="text-xs text-slate-300 mt-0.5 font-mono tabular-nums">
                  Total Cuts: <strong>{shutDownRecord.totalCuts}</strong> · Cash Drawer: <strong>{formatRM(shutDownRecord.totalCash)}</strong> · QR Pay: <strong>{formatRM(shutDownRecord.totalQr)}</strong> · Tips: <strong>{formatRM(shutDownRecord.totalTips)}</strong> · Grand Total: <strong className="text-amber-400">{formatRM(shutDownRecord.grandTotal)}</strong>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsShutDownModalOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-amber-500 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                View 10:00 PM Closing Slip
              </button>
              <button
                type="button"
                onClick={() => onReopenDay(branchId)}
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Unlock Sheet</span>
              </button>
            </div>
          </div>
        )}

        {/* Top Live Branch Summary Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-4 rounded-xl bg-[#111724] border border-slate-800">
            <span className="text-xs text-slate-400 block">Shop Total Cuts</span>
            <span className="text-xl font-bold font-mono tabular-nums text-white mt-1 block">
              {closingReport.totalCuts} cuts
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#111724] border border-slate-800">
            <span className="text-xs text-slate-400 block">Cash Column Total</span>
            <span className="text-xl font-bold font-mono tabular-nums text-emerald-400 mt-1 block">
              {formatRM(closingReport.totalCash)}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#111724] border border-slate-800">
            <span className="text-xs text-slate-400 block">QR Column Total</span>
            <span className="text-xl font-bold font-mono tabular-nums text-sky-400 mt-1 block">
              {formatRM(closingReport.totalQr)}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#111724] border border-slate-800">
            <span className="text-xs text-slate-400 block">Tip Column Total</span>
            <span className="text-xl font-bold font-mono tabular-nums text-amber-400 mt-1 block">
              {formatRM(closingReport.totalTips)}
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1 p-4 rounded-xl bg-[#111724] border border-slate-800">
            <span className="text-xs text-slate-400 block">Shop Grand Total</span>
            <span className="text-xl font-bold font-mono tabular-nums text-white mt-1 block">
              {formatRM(closingReport.grandTotal)}
            </span>
          </div>
        </section>

        {/* Side-by-Side Barber Excel Columns */}
        <section
          aria-label="Barber Excel Sheets"
          className={`grid grid-cols-1 ${
            closingReport.barberSummaries.length > 1 ? 'lg:grid-cols-2' : 'lg:grid-cols-1 max-w-3xl mx-auto'
          } gap-6 items-start`}
        >
          {closingReport.barberSummaries.map((bSheet, barberIdx) => {
            const draft = getDraft(bSheet.barberId);
            const err = rowError[bSheet.barberId];
            const nextRowNumber = bSheet.rows.length + 1;
            const draftTotal =
              (Number(draft.cash) || 0) +
              (Number(draft.qr) || 0) +
              (Number(draft.tip) || 0);

            return (
              <div
                key={bSheet.barberId}
                className="rounded-xl bg-[#111724] border border-slate-800 overflow-hidden flex flex-col"
              >
                {/* Barber Column Header */}
                <div className="px-5 py-4 bg-[#0E131F] border-b border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono text-amber-400 font-semibold">
                      BARBER COLUMN #{barberIdx + 1} · CHAIR #{bSheet.chairNumber}
                    </span>
                    <h2 className="text-xl font-extrabold text-white mt-0.5 uppercase tracking-wide">
                      {bSheet.barberName}
                    </h2>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <span className="text-xs text-slate-400 block">
                      {bSheet.cutsCount} cuts · Tips {formatRM(bSheet.tipsTotal)}
                    </span>
                    <span className="text-lg font-bold text-amber-400">
                      {formatRM(bSheet.grandTotal)}
                    </span>
                  </div>
                </div>

                {/* Excel Spreadsheet Grid */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse font-mono tabular-nums text-xs">
                    <thead>
                      <tr className="bg-[#0B0F17] border-b border-slate-800 text-[11px] font-semibold text-slate-400">
                        <th className="py-2.5 px-3 border-r border-slate-800 w-12 text-center">
                          Row
                        </th>
                        <th className="py-2.5 px-3 border-r border-slate-800 w-16">
                          Time
                        </th>
                        <th className="py-2.5 px-3 border-r border-slate-800 text-emerald-400">
                          Cash (RM)
                        </th>
                        <th className="py-2.5 px-3 border-r border-slate-800 text-sky-400">
                          QR (RM)
                        </th>
                        <th className="py-2.5 px-3 border-r border-slate-800 text-amber-400">
                          Tip (RM)
                        </th>
                        <th className="py-2.5 px-3 border-r border-slate-800 text-right">
                          Total
                        </th>
                        <th className="py-2.5 px-2 text-center w-10">Del</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {bSheet.rows.map((row, idx) => {
                        const rowCash = getRowCash(row);
                        const rowQr = getRowQr(row);
                        return (
                          <tr
                            key={row.id}
                            className="hover:bg-slate-800/35 transition-colors"
                          >
                            <td className="py-2 px-3 border-r border-slate-800/80 text-center text-slate-400">
                              {idx + 1}
                            </td>
                            <td className="py-2 px-3 border-r border-slate-800/80 text-slate-400">
                              {row.time}
                            </td>
                            <td className="py-2 px-3 border-r border-slate-800/80 font-semibold text-emerald-400">
                              {rowCash > 0 ? `RM ${rowCash}` : '—'}
                            </td>
                            <td className="py-2 px-3 border-r border-slate-800/80 font-semibold text-sky-400">
                              {rowQr > 0 ? `RM ${rowQr}` : '—'}
                            </td>
                            <td className="py-2 px-3 border-r border-slate-800/80 text-amber-400">
                              {row.tip > 0 ? `RM ${row.tip}` : '—'}
                            </td>
                            <td className="py-2 px-3 border-r border-slate-800/80 text-right font-bold text-white">
                              RM {row.total}
                            </td>
                            <td className="py-2 px-2 text-center">
                              {!shutDownRecord && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteTransaction(row.id)}
                                  aria-label={`Delete row ${idx + 1} for ${bSheet.barberName}`}
                                  className="p-1 rounded text-slate-500 hover:text-red-400 cursor-pointer"
                                  title="Delete row"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}

                      {/* Active Excel Key-In Row at Bottom */}
                      {!shutDownRecord && (
                        <tr className="bg-amber-500/10 border-t-2 border-amber-500/50">
                          <td className="py-2 px-2 border-r border-slate-800 text-center font-bold text-amber-400">
                            #{nextRowNumber}
                          </td>
                          <td className="py-2 px-2 border-r border-slate-800 text-[11px] text-slate-400">
                            NOW
                          </td>
                          <td className="p-1.5 border-r border-slate-800">
                            <input
                              ref={(el) => {
                                cashInputRefs.current[bSheet.barberId] = el;
                              }}
                              type="number"
                              min={0}
                              aria-label={`Cash RM for ${bSheet.barberName}`}
                              value={draft.cash}
                              onChange={(e) =>
                                updateDraft(bSheet.barberId, { cash: e.target.value })
                              }
                              onKeyDown={(e) =>
                                handleKeyDownInRow(e, bSheet.barberId, bSheet.barberName)
                              }
                              placeholder="Cash RM"
                              className="w-full px-2.5 py-1.5 rounded bg-[#0B0F17] border border-slate-700 text-xs font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                            />
                          </td>
                          <td className="p-1.5 border-r border-slate-800">
                            <input
                              type="number"
                              min={0}
                              aria-label={`QR RM for ${bSheet.barberName}`}
                              value={draft.qr}
                              onChange={(e) =>
                                updateDraft(bSheet.barberId, { qr: e.target.value })
                              }
                              onKeyDown={(e) =>
                                handleKeyDownInRow(e, bSheet.barberId, bSheet.barberName)
                              }
                              placeholder="QR RM"
                              className="w-full px-2.5 py-1.5 rounded bg-[#0B0F17] border border-slate-700 text-xs font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                            />
                          </td>
                          <td className="p-1.5 border-r border-slate-800">
                            <input
                              type="number"
                              min={0}
                              aria-label={`Tip RM for ${bSheet.barberName}`}
                              value={draft.tip}
                              onChange={(e) =>
                                updateDraft(bSheet.barberId, { tip: e.target.value })
                              }
                              onKeyDown={(e) =>
                                handleKeyDownInRow(e, bSheet.barberId, bSheet.barberName)
                              }
                              placeholder="Tip RM"
                              className="w-full px-2.5 py-1.5 rounded bg-[#0B0F17] border border-slate-700 text-xs font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                            />
                          </td>
                          <td className="py-2 px-3 border-r border-slate-800 text-right font-bold text-amber-400">
                            RM {draftTotal}
                          </td>
                          <td className="p-1.5 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                handleCommitRow(bSheet.barberId, bSheet.barberName)
                              }
                              aria-label={`Enter row for ${bSheet.barberName}`}
                              className="p-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold cursor-pointer inline-flex items-center justify-center"
                              title="Press Enter to save row"
                            >
                              <CornerDownLeft className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {err && (
                  <div
                    role="alert"
                    className="px-4 py-2 bg-red-950/70 border-t border-red-800 text-xs text-red-200 font-medium"
                  >
                    {err}
                  </div>
                )}

                {/* Barber Column Totals Footer */}
                <div className="p-4 bg-[#0E131F] border-t border-slate-800 grid grid-cols-4 gap-2 text-xs font-mono tabular-nums">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Cash Total</span>
                    <span className="font-bold text-emerald-400">{formatRM(bSheet.cashTotal)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">QR Total</span>
                    <span className="font-bold text-sky-400">{formatRM(bSheet.qrTotal)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Tip Total</span>
                    <span className="font-bold text-amber-400">{formatRM(bSheet.tipsTotal)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[10px]">Column Total</span>
                    <span className="font-extrabold text-amber-400 text-sm">
                      {formatRM(bSheet.grandTotal)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Bottom 10:00 PM Shut Down Bar */}
        <section className="p-5 rounded-xl bg-[#111724] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-white">
              Night 10:00 PM Shop Shut Down & Auto-Calculation
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Once last customer is done at 10:00 PM, click Shut Down to auto-calculate Cash, QR, and Tip columns for each barber.
            </p>
          </div>
          <button
            type="button"
            onClick={handleTriggerShutDown}
            className="px-5 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Power className="w-4 h-4" />
            <span>10:00 PM Shut Down & Auto-Calculate</span>
          </button>
        </section>
      </main>

      {/* 10:00 PM Shut Down Auto-Calculation Modal */}
      {isShutDownModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="shutdown-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
        >
          <div className="w-full max-w-2xl rounded-xl bg-[#111724] border border-slate-700 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#0E131F] border-b border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono text-amber-400 font-semibold">
                  10:00 PM END-OF-DAY Z-REPORT
                </span>
                <h2 id="shutdown-modal-title" className="text-lg font-extrabold text-white">
                  {branch.name} — Daily Closing Calculation
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsShutDownModalOpen(false)}
                className="px-3 py-1 rounded bg-slate-800 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Barber-by-Barber Breakdown Table */}
              <div>
                <h3 className="text-xs font-semibold text-slate-400 mb-2">
                  Auto-Calculated Breakdown by Barber (Cash | QR | Tip | Total)
                </h3>
                <div className="overflow-x-auto rounded-lg border border-slate-800">
                  <table className="w-full text-left border-collapse font-mono tabular-nums text-xs">
                    <thead>
                      <tr className="bg-[#0B0F17] border-b border-slate-800 text-slate-400">
                        <th className="py-2.5 px-3">Barber</th>
                        <th className="py-2.5 px-3 text-right">Cuts</th>
                        <th className="py-2.5 px-3 text-right">Cash (RM)</th>
                        <th className="py-2.5 px-3 text-right">QR (RM)</th>
                        <th className="py-2.5 px-3 text-right">Tip (RM)</th>
                        <th className="py-2.5 px-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {closingReport.barberSummaries.map((b) => (
                        <tr key={b.barberId}>
                          <td className="py-3 px-3 font-bold text-white uppercase">{b.barberName}</td>
                          <td className="py-3 px-3 text-right text-slate-200">{b.cutsCount}</td>
                          <td className="py-3 px-3 text-right text-emerald-400">{formatRM(b.cashTotal)}</td>
                          <td className="py-3 px-3 text-right text-sky-400">{formatRM(b.qrTotal)}</td>
                          <td className="py-3 px-3 text-right text-amber-400">{formatRM(b.tipsTotal)}</td>
                          <td className="py-3 px-3 text-right font-bold text-white">{formatRM(b.grandTotal)}</td>
                        </tr>
                      ))}
                      <tr className="bg-[#0B0F17] font-bold">
                        <td className="py-3 px-3 text-white">SHOP TOTAL</td>
                        <td className="py-3 px-3 text-right text-white">{closingReport.totalCuts}</td>
                        <td className="py-3 px-3 text-right text-emerald-400">{formatRM(closingReport.totalCash)}</td>
                        <td className="py-3 px-3 text-right text-sky-400">{formatRM(closingReport.totalQr)}</td>
                        <td className="py-3 px-3 text-right text-amber-400">{formatRM(closingReport.totalTips)}</td>
                        <td className="py-3 px-3 text-right text-amber-400 text-sm">{formatRM(closingReport.grandTotal)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Cash & QR Settlement Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono tabular-nums">
                <div className="p-4 rounded-lg bg-[#0B0F17] border border-slate-800">
                  <span className="text-xs text-slate-400 block">Cash Column Total</span>
                  <span className="text-xl font-bold text-emerald-400 mt-1 block">
                    {formatRM(closingReport.totalCash)}
                  </span>
                </div>
                <div className="p-4 rounded-lg bg-[#0B0F17] border border-slate-800">
                  <span className="text-xs text-slate-400 block">QR Column Total</span>
                  <span className="text-xl font-bold text-sky-400 mt-1 block">
                    {formatRM(closingReport.totalQr)}
                  </span>
                </div>
                <div className="p-4 rounded-lg bg-[#0B0F17] border border-slate-800">
                  <span className="text-xs text-slate-400 block">Grand Total (Inc. Tips)</span>
                  <span className="text-xl font-bold text-amber-400 mt-1 block">
                    {formatRM(closingReport.grandTotal)}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsShutDownModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-medium text-slate-200 cursor-pointer"
                >
                  Back to Sheet
                </button>
                <button
                  type="button"
                  onClick={handleFinalizeShutDown}
                  className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm cursor-pointer flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm 10:00 PM Shut Down ({formatRM(closingReport.grandTotal)})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}