'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { STATUS_LIST } from '@/lib/constants';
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

export default function PesananPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data, error: err } = await supabase
          .from('pesanan')
          .select(
            'id_pesanan, kode_pesanan, status, tanggal_masuk, pelanggan(nama), layanan(nama_layanan)'
          )
          .order('tanggal_masuk', { ascending: false })
          .order('id_pesanan', { ascending: false });
        if (err) {
          setError('Gagal memuat daftar pesanan.');
        } else {
          setOrders((data as unknown as OrderRow[]) || []);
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
    return orders.filter((o) => {
      if (statusFilter && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.kode_pesanan.toLowerCase().includes(q) ||
        (o.pelanggan?.nama ?? '').toLowerCase().includes(q) ||
        (o.layanan?.nama_layanan ?? '').toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  return (
    <>
      <div className="admin-page-title">
        <div>
          <h1>Data Pesanan</h1>
          <p>Cari dan pantau pesanan laundry yang tersimpan di Supabase.</p>
        </div>
      </div>

      {error && (
        <div role="alert" className="app-alert alert-error">
          {error}
        </div>
      )}

      <div className="page-quick-action">
        <Link className="btn btn-sm" href="/admin/pesanan/tambah">
          + Tambah Pesanan
        </Link>
      </div>

      <section className="admin-card">
        <div className="filter-row">
          <div className="search-input">
            ⌕ &nbsp;
            <input
              type="search"
              placeholder="Cari kode, pelanggan, atau layanan"
              aria-label="Cari pesanan"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Semua Status</option>
            {STATUS_LIST.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <span className="date-badge">{filtered.length} pesanan</span>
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
              {filtered.map((o) => (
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
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6}>Belum ada pesanan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
