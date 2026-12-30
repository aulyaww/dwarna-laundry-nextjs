import type { Metadata } from 'next';
import CekStatusClient from './CekStatusClient';

export const metadata: Metadata = {
  title: 'Cek Status',
};

export default function CekStatusPage() {
  return <CekStatusClient />;
}
