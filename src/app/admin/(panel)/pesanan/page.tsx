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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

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

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      Diterima: 0,
      Diproses: 0,
      Dikemas: 0,
      Selesai: 0,
    };
    for (const o of orders) {
      if (o.status in map) map[o.status]++;
    }
    return map;
  }, [orders]);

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
    <div className="adm-v2">
      {/* Header Banner */}
      <section className="adm-v2-head">
        <div>
          <span className="adm-v2-eyebrow">MANAJEMEN PESANAN</span>
          <h1>Data Pesanan</h1>
          <p>Cari, filter, dan pantau seluruh pesanan laundry di Supabase.</p>
        </div>
        <Link className="btn" href="/admin/pesanan/tambah">
          <i className="fa-solid fa-plus" aria-hidden="true" />
          &nbsp; Tambah Pesanan
        </Link>
      </section>

      {error && (
        <div role="alert" className="app-alert alert-error">
          {error}
        </div>
      )}

      {/* Status Filter Chips */}
      <section className="adm-v2-chips-row" aria-label="Filter status pesanan">
        <button
          type="button"
          className={`adm-v2-chip${statusFilter === '' ? ' is-active' : ''}`}
          onClick={() => setStatusFilter('')}
        >
          <span>Semua</span>
          <b>{loading ? '…' : orders.length}</b>
        </button>
        {STATUS_LIST.map((s) => (
          <button
            key={s}
            type="button"
            className={`adm-v2-chip${statusFilter === s ? ' is-active' : ''}`}
            onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
          >
            <span>{s}</span>
            <b>{loading ? '…' : counts[s] ?? 0}</b>
          </button>
        ))}
      </section>

      {/* Data Card */}
      <section className="adm-v2-card">
        <div className="adm-v2-toolbar">
          <div className="adm-v2-search">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <input
              type="search"
              placeholder="Cari kode, pelanggan, atau layanan..."
              aria-label="Cari pesanan"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="adm-v2-select"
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
          <span className="adm-v2-count">{filtered.length} pesanan</span>
        </div>

        <div className="table-wrap">
          <table className="data-table adm-v2-table">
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
              {filtered.map((o) => {
                const nama = o.pelanggan?.nama ?? '–';
                return (
                  <tr key={o.id_pesanan}>
                    <td className="code-cell">
                      <span className="adm-v2-code">{o.kode_pesanan}</span>
                    </td>
                    <td>
                      <div className="adm-v2-person">
                        <span className="adm-v2-avatar" aria-hidden="true">
                          {getInitials(nama)}
                        </span>
                        <strong>{nama}</strong>
                      </div>
                    </td>
                    <td>{o.layanan?.nama_layanan ?? '–'}</td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="adm-v2-muted">{waktu(o.tanggal_masuk)}</td>
                    <td>
                      <Link
                        className="adm-v2-action-btn"
                        href={`/admin/pesanan/${o.id_pesanan}`}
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
                    Belum ada pesanan yang cocok.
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
