import type { Metadata } from 'next';
import CaraOrderClient from './CaraOrderClient';

export const metadata: Metadata = {
  title: 'Cara Order',
};

export default function CaraOrderPage() {
  return <CaraOrderClient />;
}
