import { ShopId } from './branches';

export interface SeriesPoint {
  label: string;
  'setia-prima': number;
  'setia-taipan': number;
  'setia-indah': number;
  tickets: Record<ShopId, number>;
}

export const REVENUE_14_DAYS: SeriesPoint[] = [
  { label: 'Oct 12', 'setia-prima': 1680, 'setia-taipan': 1390, 'setia-indah': 1210, tickets: { 'setia-prima': 34, 'setia-taipan': 28, 'setia-indah': 25 } },
  { label: 'Oct 13', 'setia-prima': 1590, 'setia-taipan': 1320, 'setia-indah': 1180, tickets: { 'setia-prima': 32, 'setia-taipan': 27, 'setia-indah': 24 } },
  { label: 'Oct 14', 'setia-prima': 1740, 'setia-taipan': 1460, 'setia-indah': 1290, tickets: { 'setia-prima': 35, 'setia-taipan': 30, 'setia-indah': 26 } },
  { label: 'Oct 15', 'setia-prima': 1810, 'setia-taipan': 1510, 'setia-indah': 1340, tickets: { 'setia-prima': 37, 'setia-taipan': 31, 'setia-indah': 27 } },
  { label: 'Oct 16', 'setia-prima': 2090, 'setia-taipan': 1760, 'setia-indah': 1520, tickets: { 'setia-prima': 42, 'setia-taipan': 36, 'setia-indah': 31 } },
  { label: 'Oct 17', 'setia-prima': 2420, 'setia-taipan': 2040, 'setia-indah': 1790, tickets: { 'setia-prima': 48, 'setia-taipan': 41, 'setia-indah': 36 } },
  { label: 'Oct 18', 'setia-prima': 2280, 'setia-taipan': 1920, 'setia-indah': 1680, tickets: { 'setia-prima': 45, 'setia-taipan': 39, 'setia-indah': 34 } },
  { label: 'Oct 19', 'setia-prima': 1650, 'setia-taipan': 1380, 'setia-indah': 1220, tickets: { 'setia-prima': 33, 'setia-taipan': 28, 'setia-indah': 25 } },
  { label: 'Oct 20', 'setia-prima': 1720, 'setia-taipan': 1440, 'setia-indah': 1260, tickets: { 'setia-prima': 35, 'setia-taipan': 29, 'setia-indah': 26 } },
  { label: 'Oct 21', 'setia-prima': 1790, 'setia-taipan': 1490, 'setia-indah': 1310, tickets: { 'setia-prima': 36, 'setia-taipan': 30, 'setia-indah': 27 } },
  { label: 'Oct 22', 'setia-prima': 1880, 'setia-taipan': 1580, 'setia-indah': 1390, tickets: { 'setia-prima': 38, 'setia-taipan': 32, 'setia-indah': 28 } },
  { label: 'Oct 23', 'setia-prima': 2190, 'setia-taipan': 1840, 'setia-indah': 1610, tickets: { 'setia-prima': 44, 'setia-taipan': 37, 'setia-indah': 33 } },
  { label: 'Oct 24', 'setia-prima': 2510, 'setia-taipan': 2120, 'setia-indah': 1860, tickets: { 'setia-prima': 50, 'setia-taipan': 43, 'setia-indah': 38 } },
  { label: 'Today', 'setia-prima': 1705, 'setia-taipan': 1473, 'setia-indah': 1166, tickets: { 'setia-prima': 30, 'setia-taipan': 26, 'setia-indah': 21 } },
];

export const REVENUE_7_DAYS: SeriesPoint[] = REVENUE_14_DAYS.slice(7);

export const REVENUE_12_MONTHS: SeriesPoint[] = [
  { label: 'Nov', 'setia-prima': 48200, 'setia-taipan': 39800, 'setia-indah': 35400, tickets: { 'setia-prima': 965, 'setia-taipan': 810, 'setia-indah': 720 } },
  { label: 'Dec', 'setia-prima': 56400, 'setia-taipan': 46900, 'setia-indah': 41800, tickets: { 'setia-prima': 1120, 'setia-taipan': 940, 'setia-indah': 845 } },
  { label: 'Jan', 'setia-prima': 51900, 'setia-taipan': 43200, 'setia-indah': 38100, tickets: { 'setia-prima': 1035, 'setia-taipan': 870, 'setia-indah': 775 } },
  { label: 'Feb', 'setia-prima': 49500, 'setia-taipan': 41400, 'setia-indah': 36900, tickets: { 'setia-prima': 990, 'setia-taipan': 835, 'setia-indah': 750 } },
  { label: 'Mar', 'setia-prima': 58900, 'setia-taipan': 49100, 'setia-indah': 43600, tickets: { 'setia-prima': 1175, 'setia-taipan': 985, 'setia-indah': 880 } },
  { label: 'Apr', 'setia-prima': 61200, 'setia-taipan': 51800, 'setia-indah': 45200, tickets: { 'setia-prima': 1220, 'setia-taipan': 1040, 'setia-indah': 915 } },
  { label: 'May', 'setia-prima': 52400, 'setia-taipan': 43900, 'setia-indah': 38900, tickets: { 'setia-prima': 1045, 'setia-taipan': 880, 'setia-indah': 790 } },
  { label: 'Jun', 'setia-prima': 53800, 'setia-taipan': 45100, 'setia-indah': 39700, tickets: { 'setia-prima': 1075, 'setia-taipan': 905, 'setia-indah': 805 } },
  { label: 'Jul', 'setia-prima': 54900, 'setia-taipan': 46200, 'setia-indah': 40800, tickets: { 'setia-prima': 1095, 'setia-taipan': 925, 'setia-indah': 825 } },
  { label: 'Aug', 'setia-prima': 56100, 'setia-taipan': 47400, 'setia-indah': 41600, tickets: { 'setia-prima': 1120, 'setia-taipan': 950, 'setia-indah': 840 } },
  { label: 'Sep', 'setia-prima': 55300, 'setia-taipan': 46800, 'setia-indah': 41100, tickets: { 'setia-prima': 1105, 'setia-taipan': 935, 'setia-indah': 830 } },
  { label: 'Oct', 'setia-prima': 57800, 'setia-taipan': 48900, 'setia-indah': 42900, tickets: { 'setia-prima': 1155, 'setia-taipan': 980, 'setia-indah': 870 } },
];

export interface HourlyTraffic {
  hour: string;
  utilizationPct: Record<ShopId | 'all', number>;
  avgTickets: Record<ShopId | 'all', number>;
}

export const BUSIEST_HOURS: HourlyTraffic[] = [
  { hour: '10:00 – 12:00', utilizationPct: { all: 58, 'setia-prima': 62, 'setia-taipan': 56, 'setia-indah': 54 }, avgTickets: { all: 16, 'setia-prima': 7, 'setia-taipan': 5, 'setia-indah': 4 } },
  { hour: '12:00 – 14:00', utilizationPct: { all: 79, 'setia-prima': 84, 'setia-taipan': 78, 'setia-indah': 74 }, avgTickets: { all: 24, 'setia-prima': 10, 'setia-taipan': 8, 'setia-indah': 6 } },
  { hour: '14:00 – 16:00', utilizationPct: { all: 72, 'setia-prima': 76, 'setia-taipan': 71, 'setia-indah': 68 }, avgTickets: { all: 21, 'setia-prima': 9, 'setia-taipan': 7, 'setia-indah': 5 } },
  { hour: '16:00 – 18:00', utilizationPct: { all: 86, 'setia-prima': 90, 'setia-taipan': 85, 'setia-indah': 82 }, avgTickets: { all: 27, 'setia-prima': 11, 'setia-taipan': 9, 'setia-indah': 7 } },
  { hour: '18:00 – 20:00', utilizationPct: { all: 94, 'setia-prima': 96, 'setia-taipan': 94, 'setia-indah': 91 }, avgTickets: { all: 32, 'setia-prima': 13, 'setia-taipan': 11, 'setia-indah': 8 } },
  { hour: '20:00 – 22:00', utilizationPct: { all: 88, 'setia-prima': 92, 'setia-taipan': 88, 'setia-indah': 83 }, avgTickets: { all: 28, 'setia-prima': 12, 'setia-taipan': 9, 'setia-indah': 7 } },
];

export interface AnnualRecord {
  year: number;
  'setia-prima': number;
  'setia-taipan': number;
  'setia-indah': number;
  tickets: Record<ShopId, number>;
  yoyGrowth: Record<ShopId | 'all', number>;
}

export const YEAR_BY_YEAR_GRID: AnnualRecord[] = [
  {
    year: 2026,
    'setia-prima': 656400,
    'setia-taipan': 550500,
    'setia-indah': 486000,
    tickets: { 'setia-prima': 13100, 'setia-taipan': 11055, 'setia-indah': 9845 },
    yoyGrowth: { all: 14.9, 'setia-prima': 14.2, 'setia-taipan': 18.6, 'setia-indah': 11.4 },
  },
  {
    year: 2025,
    'setia-prima': 574800,
    'setia-taipan': 464100,
    'setia-indah': 436200,
    tickets: { 'setia-prima': 11680, 'setia-taipan': 9450, 'setia-indah': 8910 },
    yoyGrowth: { all: 12.8, 'setia-prima': 11.9, 'setia-taipan': 15.4, 'setia-indah': 10.8 },
  },
  {
    year: 2024,
    'setia-prima': 513600,
    'setia-taipan': 402100,
    'setia-indah': 393600,
    tickets: { 'setia-prima': 10540, 'setia-taipan': 8290, 'setia-indah': 8120 },
    yoyGrowth: { all: 10.4, 'setia-prima': 9.8, 'setia-taipan': 12.1, 'setia-indah': 9.4 },
  },
  {
    year: 2023,
    'setia-prima': 467700,
    'setia-taipan': 358600,
    'setia-indah': 359700,
    tickets: { 'setia-prima': 9690, 'setia-taipan': 7480, 'setia-indah': 7510 },
    yoyGrowth: { all: 8.2, 'setia-prima': 8.5, 'setia-taipan': 8.9, 'setia-indah': 7.1 },
  },
];
