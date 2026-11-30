export interface BarberService {
  id: string;
  name: string;
  category: 'Haircut' | 'Combo' | 'Beard' | 'Treatment';
  price: number;
  durationMin: number;
}

export const SERVICES: BarberService[] = [
  {
    id: 'srv-adult-cut',
    name: 'Hair Cut Adult',
    category: 'Haircut',
    price: 15,
    durationMin: 30,
  },
  {
    id: 'srv-kids-cut',
    name: 'Hair Cut Kids',
    category: 'Haircut',
    price: 10,
    durationMin: 25,
  },
  {
    id: 'srv-cut-shave',
    name: 'Hair Cut and Shaving',
    category: 'Combo',
    price: 25,
    durationMin: 45,
  },
  {
    id: 'srv-shaving',
    name: 'Shaving',
    category: 'Beard',
    price: 20,
    durationMin: 20,
  },
  {
    id: 'srv-facial',
    name: 'Facial',
    category: 'Treatment',
    price: 55,
    durationMin: 40,
  },
  {
    id: 'srv-hair-dye',
    name: 'Hair Dye',
    category: 'Treatment',
    price: 45,
    durationMin: 45,
  },
];