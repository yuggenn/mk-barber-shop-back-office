import { ShopId } from './branches';

export type PaymentMethod = 'QR Pay' | 'Cash' | 'Card';

export interface TicketTransaction {
  id: string;
  ticketNo?: string;
  time: string;
  clientName?: string;
  serviceId: string;
  serviceName: string;
  barberId: string;
  barberName: string;
  branchId: ShopId;
  branchName: string;
  price: number;
  cashAmount?: number;
  qrAmount?: number;
  tip: number;
  total: number;
  paymentMethod: PaymentMethod;
}

export const INITIAL_TRANSACTIONS: TicketTransaction[] = [
  {
    id: '1',
    time: '14:12',
    serviceId: 'srv-cut-shave',
    serviceName: 'Hair Cut and Shaving',
    barberId: 'brb-sojib',
    barberName: 'Sojib',
    branchId: 'setia-prima',
    branchName: 'Setia Prima',
    price: 50,
    cashAmount: 0,
    qrAmount: 50,
    tip: 0,
    total: 50,
    paymentMethod: 'QR Pay',
  },
  {
    id: '2',
    time: '14:04',
    serviceId: 'srv-adult-cut',
    serviceName: 'Hair Cut Adult',
    barberId: 'brb-choton',
    barberName: 'Choton',
    branchId: 'setia-taipan',
    branchName: 'Setia Taipan',
    price: 35,
    cashAmount: 0,
    qrAmount: 35,
    tip: 0,
    total: 35,
    paymentMethod: 'QR Pay',
  },
  {
    id: '3',
    time: '13:52',
    serviceId: 'srv-facial',
    serviceName: 'Facial',
    barberId: 'brb-roonie',
    barberName: 'Roonie',
    branchId: 'setia-indah',
    branchName: 'Setia Indah',
    price: 55,
    cashAmount: 55,
    qrAmount: 0,
    tip: 0,
    total: 55,
    paymentMethod: 'Cash',
  },
  {
    id: '4',
    time: '13:40',
    serviceId: 'srv-adult-cut',
    serviceName: 'Hair Cut Adult',
    barberId: 'brb-amjad',
    barberName: 'Amjad',
    branchId: 'setia-prima',
    branchName: 'Setia Prima',
    price: 35,
    cashAmount: 0,
    qrAmount: 35,
    tip: 0,
    total: 35,
    paymentMethod: 'QR Pay',
  },
  {
    id: '5',
    time: '13:28',
    serviceId: 'srv-shaving',
    serviceName: 'Shaving',
    barberId: 'brb-bisnu',
    barberName: 'Bisnu',
    branchId: 'setia-taipan',
    branchName: 'Setia Taipan',
    price: 20,
    cashAmount: 20,
    qrAmount: 0,
    tip: 0,
    total: 20,
    paymentMethod: 'Cash',
  },
  {
    id: '6',
    time: '13:15',
    serviceId: 'srv-hair-dye',
    serviceName: 'Hair Dye',
    barberId: 'brb-sojib',
    barberName: 'Sojib',
    branchId: 'setia-prima',
    branchName: 'Setia Prima',
    price: 45,
    cashAmount: 0,
    qrAmount: 45,
    tip: 0,
    total: 45,
    paymentMethod: 'QR Pay',
  },
  {
    id: '7',
    time: '12:48',
    serviceId: 'srv-kids-cut',
    serviceName: 'Hair Cut Kids',
    barberId: 'brb-choton',
    barberName: 'Choton',
    branchId: 'setia-taipan',
    branchName: 'Setia Taipan',
    price: 25,
    cashAmount: 25,
    qrAmount: 0,
    tip: 0,
    total: 25,
    paymentMethod: 'Cash',
  },
];