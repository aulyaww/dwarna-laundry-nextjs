import type { Metadata } from 'next';
import KontakClient from './KontakClient';

export const metadata: Metadata = {
  title: 'Kontak',
};

export default function KontakPage() {
  return <KontakClient />;
}
