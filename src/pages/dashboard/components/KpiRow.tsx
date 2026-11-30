import { StatCard } from '../../../components/base/StatCard';
import { DashboardKpis } from '../../../lib/analytics';
import { formatRM } from '../../../lib/chartColors';

interface KpiRowProps {
  kpis: DashboardKpis;
}

export function KpiRow({ kpis }: KpiRowProps) {
  return (
    <section aria-label="Key Performance Indicators" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <StatCard
        label="Sales Today"
        value={formatRM(kpis.salesToday)}
        sublabel={`${kpis.targetPct}% of ${formatRM(kpis.dailyTarget)} target`}
        trendPoints={[1420, 1580, 1690, 1610, 1840, 1920, kpis.salesToday]}
        accentColor="#F59E0B"
      />
      <StatCard
        label="Tickets Today"
        value={String(kpis.ticketsToday)}
        sublabel={`+12% vs last Sunday · Completed cuts`}
        trendPoints={[18, 22, 24, 21, 26, 28, kpis.ticketsToday]}
        accentColor="#0EA5E9"
      />
      <StatCard
        label="Average Ticket"
        value={formatRM(kpis.avgTicket)}
        sublabel="Target RM 52 · Includes combos"
        trendPoints={[48, 51, 49, 53, 55, 54, kpis.avgTicket]}
        accentColor="#10B981"
      />
      <StatCard
        label="Barber Tips Today"
        value={formatRM(kpis.tipsToday)}
        sublabel={`${kpis.tipsPctOfSales}% of gross sales · Direct to staff`}
        trendPoints={[110, 135, 128, 145, 160, 175, kpis.tipsToday]}
        accentColor="#F59E0B"
      />
    </section>
  );
}
