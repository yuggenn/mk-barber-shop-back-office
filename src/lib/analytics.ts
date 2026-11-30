import { BRANCHES, BranchId, ShopId } from '../mocks/branches';
import { Barber, SHIFT_CYCLE, ShiftCode } from '../mocks/barbers';
import { TicketTransaction, PaymentMethod } from '../mocks/transactions';
import { REVENUE_12_MONTHS } from '../mocks/sales';

export interface DashboardKpis {
  salesToday: number;
  dailyTarget: number;
  targetPct: number;
  ticketsToday: number;
  avgTicket: number;
  tipsToday: number;
  tipsPctOfSales: number;
}

export function computeDashboardKpis(
  branchId: BranchId,
  barbers: Barber[],
  transactions: TicketTransaction[]
): DashboardKpis {
  const relevantBranches =
    branchId === 'all' ? BRANCHES : BRANCHES.filter((b) => b.id === branchId);
  const relevantBarbers =
    branchId === 'all' ? barbers : barbers.filter((b) => b.branchId === branchId);
  const relevantTx =
    branchId === 'all' ? transactions : transactions.filter((t) => t.branchId === branchId);

  const barberTakings = relevantBarbers.reduce((sum, b) => sum + b.takingsToday, 0);
  const barberTips = relevantBarbers.reduce((sum, b) => sum + b.tipsToday, 0);
  const barberCuts = relevantBarbers.reduce((sum, b) => sum + b.cutsToday, 0);

  const salesToday = barberTakings + barberTips;
  const ticketsToday = Math.max(barberCuts, relevantTx.length);
  const dailyTarget = relevantBranches.reduce((sum, b) => sum + b.dailyTarget, 0);
  const targetPct = dailyTarget > 0 ? Math.round((salesToday / dailyTarget) * 100) : 0;
  const avgTicket = ticketsToday > 0 ? Math.round(salesToday / ticketsToday) : 0;
  const tipsPctOfSales = salesToday > 0 ? Number(((barberTips / salesToday) * 100).toFixed(1)) : 0;

  return {
    salesToday,
    dailyTarget,
    targetPct,
    ticketsToday,
    avgTicket,
    tipsToday: barberTips,
    tipsPctOfSales,
  };
}

export interface TicketFilters {
  branchId: BranchId;
  barberId: string;
  paymentMethod: 'ALL' | PaymentMethod;
  searchQuery: string;
}

export function filterTransactions(
  transactions: TicketTransaction[],
  filters: TicketFilters
): TicketTransaction[] {
  const q = filters.searchQuery.trim().toLowerCase();
  return transactions.filter((tx) => {
    if (filters.branchId !== 'all' && tx.branchId !== filters.branchId) return false;
    if (filters.barberId !== 'ALL' && tx.barberId !== filters.barberId) return false;
    if (filters.paymentMethod !== 'ALL' && tx.paymentMethod !== filters.paymentMethod) return false;
    if (q) {
      const hay = `${tx.ticketNo} ${tx.clientName} ${tx.serviceName} ${tx.barberName} ${tx.branchName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export interface NewSaleInput {
  branchId: ShopId;
  barberId: string;
  serviceId: string;
  clientName: string;
  price: number;
  cashAmount?: number;
  qrAmount?: number;
  tip: number;
  paymentMethod: PaymentMethod;
}

export function validateNewSaleInput(input: NewSaleInput): string | null {
  if (!input.clientName || input.clientName.trim().length < 2) {
    return 'Please enter the client name (minimum 2 characters).';
  }
  if (!input.branchId) {
    return 'Please select a branch.';
  }
  if (!input.barberId) {
    return 'Please select a barber.';
  }
  if (!input.serviceId) {
    return 'Please select a service.';
  }
  if (Number.isNaN(input.price) || input.price <= 0) {
    return 'Service price must be greater than RM 0.';
  }
  if (Number.isNaN(input.tip) || input.tip < 0) {
    return 'Tip amount cannot be negative.';
  }
  return null;
}

export interface NewBarberInput {
  name: string;
  branchId: ShopId;
  role: 'Master Barber' | 'Senior Barber' | 'Barber';
  chairNumber: number;
}

export function validateNewBarberInput(input: NewBarberInput): string | null {
  if (!input.name || input.name.trim().length < 2) {
    return 'Please enter the barber name (minimum 2 characters).';
  }
  if (!input.branchId) {
    return 'Please select a branch.';
  }
  if (Number.isNaN(input.chairNumber) || input.chairNumber < 1) {
    return 'Chair number must be 1 or higher.';
  }
  return null;
}

export function getRowCash(row: TicketTransaction): number {
  if (typeof row.cashAmount === 'number') return row.cashAmount;
  return row.paymentMethod === 'Cash' ? row.price : 0;
}

export function getRowQr(row: TicketTransaction): number {
  if (typeof row.qrAmount === 'number') return row.qrAmount;
  return row.paymentMethod !== 'Cash' ? row.price : 0;
}

export interface BarberDailySheetSummary {
  barberId: string;
  barberName: string;
  chairNumber: number;
  rows: TicketTransaction[];
  cutsCount: number;
  cutSales: number;
  tipsTotal: number;
  cashTotal: number;
  qrTotal: number;
  grandTotal: number;
}

export interface BranchClosingReport {
  branchId: ShopId;
  barberSummaries: BarberDailySheetSummary[];
  totalCuts: number;
  totalCutSales: number;
  totalTips: number;
  totalCash: number;
  totalQr: number;
  grandTotal: number;
}

export function computeStaffBranchClosing(
  branchId: ShopId,
  barbers: Barber[],
  transactions: TicketTransaction[]
): BranchClosingReport {
  const shopBarbers = barbers.filter((b) => b.branchId === branchId);
  const shopTx = transactions.filter((t) => t.branchId === branchId);

  const barberSummaries: BarberDailySheetSummary[] = shopBarbers.map((barber) => {
    const rows = shopTx
      .filter((t) => t.barberId === barber.id)
      .slice()
      .reverse();

    const cutsCount = rows.length;
    const cashTotal = rows.reduce((s, r) => s + getRowCash(r), 0);
    const qrTotal = rows.reduce((s, r) => s + getRowQr(r), 0);
    const cutSales = cashTotal + qrTotal;
    const tipsTotal = rows.reduce((s, r) => s + r.tip, 0);
    const grandTotal = cutSales + tipsTotal;

    return {
      barberId: barber.id,
      barberName: barber.name,
      chairNumber: barber.chairNumber,
      rows,
      cutsCount,
      cutSales,
      tipsTotal,
      cashTotal,
      qrTotal,
      grandTotal,
    };
  });

  const totalCuts = barberSummaries.reduce((s, b) => s + b.cutsCount, 0);
  const totalCutSales = barberSummaries.reduce((s, b) => s + b.cutSales, 0);
  const totalTips = barberSummaries.reduce((s, b) => s + b.tipsTotal, 0);
  const totalCash = barberSummaries.reduce((s, b) => s + b.cashTotal, 0);
  const totalQr = barberSummaries.reduce((s, b) => s + b.qrTotal, 0);
  const grandTotal = totalCutSales + totalTips;

  return {
    branchId,
    barberSummaries,
    totalCuts,
    totalCutSales,
    totalTips,
    totalCash,
    totalQr,
    grandTotal,
  };
}

export function getNextShiftCode(current: ShiftCode): ShiftCode {
  const idx = SHIFT_CYCLE.indexOf(current);
  if (idx === -1) return '10-7';
  return SHIFT_CYCLE[(idx + 1) % SHIFT_CYCLE.length];
}

export type ReportPeriod = 'today' | 'month' | 'ytd';

export interface ReportSummary {
  revenue: number;
  target: number;
  targetPct: number;
  tickets: number;
  avgTicket: number;
  growthPct: number;
  byBranch: Array<{
    branchId: ShopId;
    name: string;
    shortName: string;
    manager: string;
    revenue: number;
    target: number;
    targetPct: number;
    tickets: number;
    avgTicket: number;
    growthPct: number;
    sharePct: number;
  }>;
}

export function computeReportSummary(
  period: ReportPeriod,
  branchId: BranchId,
  barbers: Barber[]
): ReportSummary {
  const latestMonth = REVENUE_12_MONTHS[REVENUE_12_MONTHS.length - 1];

  const allBranchesRaw = BRANCHES.map((branch) => {
    let revenue = 0;
    let tickets = 0;
    let target = 0;

    if (period === 'today') {
      const bBarbers = barbers.filter((b) => b.branchId === branch.id);
      revenue = bBarbers.reduce((s, b) => s + b.takingsToday + b.tipsToday, 0);
      tickets = bBarbers.reduce((s, b) => s + b.cutsToday, 0);
      target = branch.dailyTarget;
    } else if (period === 'month') {
      revenue = latestMonth[branch.id];
      tickets = latestMonth.tickets[branch.id];
      target = branch.monthlyTarget;
    } else {
      revenue = REVENUE_12_MONTHS.reduce((s, m) => s + m[branch.id], 0);
      tickets = REVENUE_12_MONTHS.reduce((s, m) => s + m.tickets[branch.id], 0);
      target = branch.yearlyTarget;
    }

    const avgTicket = tickets > 0 ? Math.round(revenue / tickets) : 0;
    const targetPct = target > 0 ? Math.round((revenue / target) * 100) : 0;

    return {
      branchId: branch.id,
      name: branch.name,
      shortName: branch.shortName,
      manager: branch.manager,
      revenue,
      target,
      targetPct,
      tickets,
      avgTicket,
      growthPct: branch.growthPct,
      sharePct: 0,
    };
  });

  const totalAllBranchesRev = allBranchesRaw.reduce((s, b) => s + b.revenue, 0);
  const withShares = allBranchesRaw.map((b) => ({
    ...b,
    sharePct: totalAllBranchesRev > 0 ? Math.round((b.revenue / totalAllBranchesRev) * 100) : 0,
  }));

  const filtered =
    branchId === 'all' ? withShares : withShares.filter((b) => b.branchId === branchId);

  const revenue = filtered.reduce((s, b) => s + b.revenue, 0);
  const target = filtered.reduce((s, b) => s + b.target, 0);
  const tickets = filtered.reduce((s, b) => s + b.tickets, 0);
  const avgTicket = tickets > 0 ? Math.round(revenue / tickets) : 0;
  const targetPct = target > 0 ? Math.round((revenue / target) * 100) : 0;
  const growthPct =
    filtered.length > 0
      ? Number(
          (filtered.reduce((s, b) => s + b.growthPct, 0) / filtered.length).toFixed(1)
        )
      : 0;

  return {
    revenue,
    target,
    targetPct,
    tickets,
    avgTicket,
    growthPct,
    byBranch: withShares,
  };
}
