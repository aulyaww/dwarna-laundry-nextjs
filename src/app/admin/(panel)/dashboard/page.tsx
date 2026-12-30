'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { waktu } from '@/lib/format';
import StatusBadge from '@/components/StatusBadge';

type OrderRow = {
  id_pesanan: number;
  kode_pesanan: string;
  status: string;
  tanggal_masuk: string;
  pelanggan: { nama: string } | null;
  layanan: { nama_layanan: string } | null;
};

const CARDS = [
  { status: 'Diterima', cls: 'stat-rose', icon: 'fa-clipboard-check' },
  { status: 'Diproses', cls: 'stat-amber', icon: 'fa-gears' },
  { status: 'Dikemas', cls: 'stat-blue', icon: 'fa-box' },
  { status: 'Selesai', cls: 'stat-green', icon: 'fa-circle-check' },
] as const;

export default function DashboardPage() {
  const [counts, setCounts] = useState<Record<string, number>>({
    Diterima: 0,
    Diproses: 0,
    Dikemas: 0,
    Selesai: 0,
  });
  const [latest, setLatest] = useState<OrderRow[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const [{ data: allStatuses, error: e1 }, { data: recent, error: e2 }] =
          await Promise.all([
            supabase.from('pesanan').select('status'),
            supabase
              .from('pesanan')
              .select(
                'id_pesanan, kode_pesanan, status, tanggal_masuk, pelanggan(nama), layanan(nama_layanan)'
              )
              .order('tanggal_masuk', { ascending: false })
              .order('id_pesanan', { ascending: false })
              .limit(8),
          ]);

        if (e1 || e2) {
          setError('Gagal memuat data dashboard dari Supabase.');
        } else {
          const nextCounts: Record<string, number> = {
            Diterima: 0,
            Diproses: 0,
            Dikemas: 0,
            Selesai: 0,
          };
          for (const row of allStatuses || []) {
            if (row.status in nextCounts) nextCounts[row.status]++;
          }
          setCounts(nextCounts);
          setLatest((recent as unknown as OrderRow[]) || []);
        }
      } catch {
        setError('Konfigurasi Supabase belum diatur di .env.local.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <>
      <div className="admin-page-title">
        <div>
          <h1>Dashboard</h1>
          <p>Pantau pesanan laundry berdasarkan data yang tersimpan di Supabase.</p>
        </div>
      </div>

      {error && (
        <div role="alert" className="app-alert alert-error">
          {error}
        </div>
      )}

      <div className="stat-grid">
        {CARDS.map((c) => (
          <div className={`stat-card ${c.cls}`} key={c.status}>
            <div className="stat-head">
              <span>
                <i className={`fa-solid ${c.icon}`} />
              </span>
              <span>{c.status}</span>
            </div>
            <div className="stat-value">
              {loading ? '…' : counts[c.status] ?? 0}
            </div>
            <small>Pesanan di database</small>
          </div>
        ))}
      </div>

      <section className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>Pesanan Terbaru</h2>
            <p>Terhubung langsung ke database dWarna Laundry</p>
          </div>
          <Link className="section-link" href="/admin/pesanan">
            Lihat Semua →
          </Link>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Pelanggan</th>
                <th>Layanan</th>
                <th>Status</th>
                <th>Tanggal Masuk</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {latest.map((o) => (
                <tr key={o.id_pesanan}>
                  <td className="code-cell">{o.kode_pesanan}</td>
                  <td>{o.pelanggan?.nama ?? '–'}</td>
                  <td>{o.layanan?.nama_layanan ?? '–'}</td>
                  <td>
                    <StatusBadge status={o.status} />
                  </td>
                  <td>{waktu(o.tanggal_masuk)}</td>
                  <td>
                    <Link
                      className="action-link"
                      href={`/admin/pesanan/${o.id_pesanan}`}
                    >
                      Lihat detail →
                    </Link>
                  </td>
                </tr>
              ))}
              {!loading && latest.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    Belum ada pesanan. Tambahkan melalui menu Pesanan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
