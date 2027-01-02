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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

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
    <div className="adm-v2">
      <section className="adm-v2-head">
        <div>
          <span className="adm-v2-eyebrow">AUDIT PROSES</span>
          <h1>Riwayat Status</h1>
          <p>
            Rekam jejak perubahan proses laundry. Bukan riwayat pembayaran.
          </p>
        </div>
        <span className="adm-v2-count is-lg">
          <i className="fa-solid fa-clock-rotate-left" aria-hidden="true" />
          &nbsp; {loading ? '…' : rows.length} aktivitas
        </span>
      </section>

      {error && (
        <div role="alert" className="app-alert alert-error">
          {error}
        </div>
      )}

      <section className="adm-v2-card">
        <div className="adm-v2-toolbar">
          <div className="adm-v2-search">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <input
              type="search"
              aria-label="Cari riwayat"
              placeholder="Cari kode, nama pelanggan, atau status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="adm-v2-count">Maks. 300 terbaru</span>
        </div>

        <div className="table-wrap">
          <table className="data-table adm-v2-table">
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
              {filtered.map((r) => {
                const nama = r.pesanan?.pelanggan?.nama ?? '–';
                return (
                  <tr key={r.id_riwayat}>
                    <td className="adm-v2-muted">{waktu(r.berubah_pada)}</td>
                    <td className="code-cell">
                      <span className="adm-v2-code">
                        {r.pesanan?.kode_pesanan ?? '–'}
                      </span>
                    </td>
                    <td>
                      <div className="adm-v2-person">
                        <span className="adm-v2-avatar" aria-hidden="true">
                          {getInitials(nama)}
                        </span>
                        <strong>{nama}</strong>
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={r.status_baru} />
                    </td>
                    <td>
                      <span className="adm-v2-order-pill">Admin</span>
                    </td>
                    <td>
                      <Link
                        href={`/admin/pesanan/${r.id_pesanan}`}
                        className="adm-v2-action-btn"
                      >
                        Detail →
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="adm-v2-empty-cell">
                    Belum ada riwayat status.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
