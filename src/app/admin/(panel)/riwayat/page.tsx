'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { waktu } from '@/lib/format';
import StatusBadge from '@/components/StatusBadge';

type HistoryRow = {
  id_riwayat: number;
  status_baru: string;
  berubah_pada: string;
  id_pesanan: number;
  pesanan: {
    kode_pesanan: string;
    pelanggan: { nama: string } | null;
  } | null;
};

export default function RiwayatPage() {
  const [rows, setRows] = useState<HistoryRow[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data, error: err } = await supabase
          .from('riwayat_status')
          .select(
            'id_riwayat, status_baru, berubah_pada, id_pesanan, pesanan(kode_pesanan, pelanggan(nama))'
          )
          .order('berubah_pada', { ascending: false })
          .order('id_riwayat', { ascending: false })
          .limit(300);

        if (err) {
          setError('Gagal memuat riwayat status.');
        } else {
          setRows((data as unknown as HistoryRow[]) || []);
        }
      } catch {
        setError('Konfigurasi Supabase belum diatur di .env.local.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        (r.pesanan?.kode_pesanan ?? '').toLowerCase().includes(q) ||
        (r.pesanan?.pelanggan?.nama ?? '').toLowerCase().includes(q) ||
        r.status_baru.toLowerCase().includes(q)
    );
  }, [rows, search]);

  return (
    <>
      <div className="admin-page-title">
        <div>
          <h1>Riwayat Status</h1>
          <p>
            Rekam jejak perubahan proses laundry. Bukan riwayat pembayaran.
          </p>
        </div>
      </div>

      {error && (
        <div role="alert" className="app-alert alert-error">
          {error}
        </div>
      )}

      <section className="admin-card">
        <div className="filter-row">
          <div className="search-input">
            ⌕ &nbsp;
            <input
              type="search"
              aria-label="Cari riwayat"
              placeholder="Cari kode atau nama pelanggan"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="date-badge">Maksimal 300 riwayat terbaru</span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Kode</th>
                <th>Pelanggan</th>
                <th>Status</th>
                <th>Petugas</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id_riwayat}>
                  <td>{waktu(r.berubah_pada)}</td>
                  <td className="code-cell">
                    {r.pesanan?.kode_pesanan ?? '–'}
                  </td>
                  <td>{r.pesanan?.pelanggan?.nama ?? '–'}</td>
                  <td>
                    <StatusBadge status={r.status_baru} />
                  </td>
                  <td>Admin</td>
                  <td>
                    <Link
                      href={`/admin/pesanan/${r.id_pesanan}`}
                      className="action-link"
                    >
                      Detail →
                    </Link>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6}>Belum ada riwayat status.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
