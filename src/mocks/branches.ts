export type BranchId = 'all' | 'setia-prima' | 'setia-taipan' | 'setia-indah';
export type ShopId = Exclude<BranchId, 'all'>;

export interface Branch {
  id: ShopId;
  name: string;
  shortName: string;
  address: string;
  manager: string;
  phone: string;
  hours: string;
  totalChairs: number;
  dailyTarget: number;
  monthlyTarget: number;
  yearlyTarget: number;
  growthPct: number;
}

export const BRANCHES: Branch[] = [
  {
    id: 'setia-prima',
    name: 'MK Barber Shop · Setia Prima',
    shortName: 'Setia Prima',
    address: 'No. 18-G, Jalan Setia Prima S U13/S, Setia Alam',
    manager: 'Sojib',
    phone: '+60 3-3358 4190',
    hours: '10:00 – 22:00',
    totalChairs: 2,
    dailyTarget: 1850,
    monthlyTarget: 54000,
    yearlyTarget: 648000,
    growthPct: 14.2,
  },
  {
    id: 'setia-taipan',
    name: 'MK Barber Shop · Setia Taipan',
    shortName: 'Setia Taipan',
    address: 'No. 42-G, Jalan Setia Gemilang BG U13/BG, Setia Taipan',
    manager: 'Choton',
    phone: '+60 3-3362 8821',
    hours: '10:00 – 22:00',
    totalChairs: 2,
    dailyTarget: 1550,
    monthlyTarget: 45000,
    yearlyTarget: 540000,
    growthPct: 18.6,
  },
  {
    id: 'setia-indah',
    name: 'MK Barber Shop · Setia Indah',
    shortName: 'Setia Indah',
    address: 'No. 9-G, Jalan Setia Indah X U13/X, Setia Indah',
    manager: 'Roonie',
    phone: '+60 3-3345 1094',
    hours: '10:00 – 22:00',
    totalChairs: 2,
    dailyTarget: 1400,
    monthlyTarget: 41000,
    yearlyTarget: 492000,
    growthPct: 11.4,
  },
];

export const BRANCH_MAP: Record<ShopId, Branch> = {
  'setia-prima': BRANCHES[0],
  'setia-taipan': BRANCHES[1],
  'setia-indah': BRANCHES[2],
};
