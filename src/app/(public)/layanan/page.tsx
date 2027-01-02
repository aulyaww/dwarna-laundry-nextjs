import type { Metadata } from 'next';
import LayananClient from './LayananClient';

export const metadata: Metadata = {
  title: 'Layanan',
};

export default function LayananPage() {
  return <LayananClient />;
}
