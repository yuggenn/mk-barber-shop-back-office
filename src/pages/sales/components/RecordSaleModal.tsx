import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { BRANCHES, ShopId } from '../../../mocks/branches';
import { Barber } from '../../../mocks/barbers';
import { SERVICES } from '../../../mocks/services';
import { PaymentMethod } from '../../../mocks/transactions';
import { NewSaleInput, validateNewSaleInput } from '../../../lib/analytics';
import { formatRM } from '../../../lib/chartColors';

interface RecordSaleModalProps {
  isOpen: boolean;
  defaultBranch: ShopId;
  barbers: Barber[];
  onClose: () => void;
  onSubmitSale: (sale: NewSaleInput) => void;
}

export function RecordSaleModal({
  isOpen,
  defaultBranch,
  barbers,
  onClose,
  onSubmitSale,
}: RecordSaleModalProps) {
  const [branchId, setBranchId] = useState<ShopId>(defaultBranch);
  const branchBarbers = barbers.filter((b) => b.branchId === branchId);

  const [barberId, setBarberId] = useState<string>(branchBarbers[0]?.id ?? '');
  const [serviceId, setServiceId] = useState<string>(SERVICES[0].id);
  const [price, setPrice] = useState<number>(SERVICES[0].price);
  const [tip, setTip] = useState<number>(5);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QR Pay');
  const [clientName, setClientName] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setBranchId(defaultBranch);
      const list = barbers.filter((b) => b.branchId === defaultBranch);
      setBarberId(list[0]?.id ?? '');
      setServiceId(SERVICES[0].id);
      setPrice(SERVICES[0].price);
      setTip(5);
      setPaymentMethod('QR Pay');
      setClientName('');
      setError(null);
    }
  }, [isOpen, defaultBranch, barbers]);

  const handleBranchChange = (newBranch: ShopId) => {
    setBranchId(newBranch);
    const list = barbers.filter((b) => b.branchId === newBranch);
    setBarberId(list[0]?.id ?? '');
  };

  const handleServiceChange = (newServiceId: string) => {
    setServiceId(newServiceId);
    const found = SERVICES.find((s) => s.id === newServiceId);
    if (found) {
      setPrice(found.price);
    }
  };

  if (!isOpen) return null;

  const totalAmount = (Number(price) || 0) + (Number(tip) || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: NewSaleInput = {
      branchId,
      barberId,
      serviceId,
      clientName: clientName.trim(),
      price: Number(price),
      tip: Number(tip),
      paymentMethod,
    };

    const validationError = validateNewSaleInput(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    onSubmitSale(payload);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-sale-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-xl bg-[#111724] border border-slate-700/80 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 id="record-sale-title" className="text-base font-bold text-white">
              Record a New POS Ticket
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Logs straight into today’s branch ledger and barber takings
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-950/60 border border-red-800/80 text-xs text-red-200 font-medium"
            >
              {error}
            </div>
          )}

          {/* Client Name */}
          <div>
            <label htmlFor="sale-client-name" className="block text-xs font-semibold text-slate-300 mb-1.5">
              Client Name *
            </label>
            <input
              id="sale-client-name"
              type="text"
              value={clientName}
              onChange={(e) => {
                setClientName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Encik Razak / Jason Lim"
              className="w-full px-3.5 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Shop & Barber */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sale-branch" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Branch Shop
              </label>
              <select
                id="sale-branch"
                value={branchId}
                onChange={(e) => handleBranchChange(e.target.value as ShopId)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                {BRANCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sale-barber" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Barber
              </label>
              <select
                id="sale-barber"
                value={barberId}
                onChange={(e) => setBarberId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                {branchBarbers.map((barber) => (
                  <option key={barber.id} value={barber.id}>
                    {barber.name} (Chair #{barber.chairNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Service Selection */}
          <div>
            <label htmlFor="sale-service" className="block text-xs font-semibold text-slate-300 mb-1.5">
              Service Package (Auto-fills RM Price)
            </label>
            <select
              id="sale-service"
              value={serviceId}
              onChange={(e) => handleServiceChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-500"
            >
              {SERVICES.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  {srv.name} — RM {srv.price}
                </option>
              ))}
            </select>
          </div>

          {/* Price, Tip & Payment Type */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="sale-price" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Price (RM)
              </label>
              <input
                id="sale-price"
                type="number"
                min={1}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label htmlFor="sale-tip" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Barber Tip (RM)
              </label>
              <input
                id="sale-tip"
                type="number"
                min={0}
                value={tip}
                onChange={(e) => setTip(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label htmlFor="sale-payment" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Payment Type
              </label>
              <select
                id="sale-payment"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                <option value="QR Pay">QR Pay (DuitNow)</option>
                <option value="Cash">Cash</option>
                <option value="Card">Debit / Credit Card</option>
              </select>
            </div>
          </div>

          {/* Summary Bar */}
          <div className="p-3.5 rounded-lg bg-[#0B0F17] border border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">Total Ticket Charge</span>
            <span className="text-lg font-bold font-mono tabular-nums text-amber-400">
              {formatRM(totalAmount)}
            </span>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm cursor-pointer"
            >
              Save Ticket ({formatRM(totalAmount)})
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
