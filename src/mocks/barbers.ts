import { ShopId } from './branches';

export type BarberStatus = 'in-chair' | 'available' | 'on-break' | 'off';
export type ShiftCode = '10-7' | '10-10' | '1-10' | 'OFF';
export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export const DAYS_OF_WEEK: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const SHIFT_CYCLE: ShiftCode[] = ['10-7', '10-10', '1-10', 'OFF'];

export interface Barber {
  id: string;
  name: string;
  role: 'Master Barber' | 'Senior Barber' | 'Barber';
  branchId: ShopId;
  chairNumber: number;
  status: BarberStatus;
  currentClient?: string;
  currentService?: string;
  startedAt?: string;
  cutsToday: number;
  takingsToday: number;
  tipsToday: number;
  rating: number;
  specialties: string[];
  rota: Record<DayOfWeek, ShiftCode>;
}

export const INITIAL_BARBERS: Barber[] = [
  // SETIA PRIMA — SOJIB & AMJAD
  {
    id: 'brb-sojib',
    name: 'Sojib',
    role: 'Master Barber',
    branchId: 'setia-prima',
    chairNumber: 1,
    status: 'in-chair',
    currentClient: 'Tengku Faris',
    currentService: 'MK Full Executive Package',
    startedAt: '14:15',
    cutsToday: 16,
    takingsToday: 890,
    tipsToday: 75,
    rating: 4.95,
    specialties: ['Skin Fade', 'Hot Towel Razor', 'Executive Contour'],
    rota: { Mon: '10-10', Tue: '10-10', Wed: '10-7', Thu: 'OFF', Fri: '10-10', Sat: '10-10', Sun: '10-10' },
  },
  {
    id: 'brb-amjad',
    name: 'Amjad',
    role: 'Senior Barber',
    branchId: 'setia-prima',
    chairNumber: 2,
    status: 'available',
    cutsToday: 14,
    takingsToday: 695,
    tipsToday: 45,
    rating: 4.88,
    specialties: ['Taper Fade', 'Asian Textured Crop', 'Beard Lineup'],
    rota: { Mon: '10-10', Tue: 'OFF', Wed: '10-10', Thu: '10-10', Fri: '10-10', Sat: '10-10', Sun: '10-10' },
  },

  // SETIA TAIPAN — CHOTON & BISNU
  {
    id: 'brb-choton',
    name: 'Choton',
    role: 'Master Barber',
    branchId: 'setia-taipan',
    chairNumber: 1,
    status: 'in-chair',
    currentClient: 'Dato’ Sri Azlan',
    currentService: 'MK Full Executive Package',
    startedAt: '14:05',
    cutsToday: 14,
    takingsToday: 790,
    tipsToday: 65,
    rating: 4.94,
    specialties: ['Executive Scissor', 'Royal Shave', 'Zero Fade'],
    rota: { Mon: '10-10', Tue: '10-7', Wed: 'OFF', Thu: '10-10', Fri: '10-10', Sat: '10-10', Sun: '10-10' },
  },
  {
    id: 'brb-bisnu',
    name: 'Bisnu',
    role: 'Senior Barber',
    branchId: 'setia-taipan',
    chairNumber: 2,
    status: 'available',
    cutsToday: 12,
    takingsToday: 575,
    tipsToday: 43,
    rating: 4.87,
    specialties: ['Low Drop Fade', 'Mullet Taper', 'Hot Towel Shave'],
    rota: { Mon: '10-7', Tue: '10-10', Wed: '10-10', Thu: 'OFF', Fri: '10-10', Sat: '10-10', Sun: '10-10' },
  },

  // SETIA INDAH — ROONIE
  {
    id: 'brb-roonie',
    name: 'Roonie',
    role: 'Master Barber',
    branchId: 'setia-indah',
    chairNumber: 1,
    status: 'in-chair',
    currentClient: 'Arvind Menon',
    currentService: 'Signature Skin Fade & Cut',
    startedAt: '14:18',
    cutsToday: 15,
    takingsToday: 840,
    tipsToday: 65,
    rating: 4.93,
    specialties: ['Razor Skin Fade', 'Beard Sculpting', 'Scissor Work'],
    rota: { Mon: '10-10', Tue: '10-10', Wed: '10-7', Thu: 'OFF', Fri: '10-10', Sat: '10-10', Sun: '10-10' },
  },
];
