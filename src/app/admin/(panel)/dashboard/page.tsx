'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { rupiah, waktu } from '@/lib/format';
import StatusBadge from '@/components/StatusBadge';

type OrderRow = {
  id_pesanan: number;
  kode_pesanan: string;
  status: 'Diterima' | 'Diproses' | 'Dikemas' | 'Selesai';
  tanggal_masuk: string;
  total_harga: number | string | null;
  pelanggan: { nama: string } | null;
  layanan: { nama_layanan: string } | null;
};

const STATUS_META = [
  {
    key: 'Diterima',
    label: 'Diterima',
    color: '#D90B20',
    soft: '#FDEBED',
    icon: 'fa-clipboard-check',
  },
  {
    key: 'Diproses',
    label: 'Diproses',
    color: '#D97706',
    soft: '#FEF3C7',
    icon: 'fa-gears',
  },
  {
    key: 'Dikemas',
    label: 'Dikemas',
    color: '#2563EB',
    soft: '#DBEAFE',
    icon: 'fa-box',
  },
  {
    key: 'Selesai',
    label: 'Selesai',
    color: '#16834A',
    soft: '#DCFCE7',
    icon: 'fa-circle-check',
  },
] as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function DashboardPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [customerCount, setCustomerCount] = useState<number>(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const [
          { data: orderData, error: e1 },
          { count: cCount, error: e2 },
        ] = await Promise.all([
          supabase
            .from('pesanan')
            .select(
              'id_pesanan, kode_pesanan, status, tanggal_masuk, total_harga, pelanggan(nama), layanan(nama_layanan)'
            )
            .order('tanggal_masuk', { ascending: false })
            .order('id_pesanan', { ascending: false }),
          supabase
            .from('pelanggan')
            .select('id_pelanggan', { count: 'exact', head: true }),
        ]);

        if (e1 || e2) {
          setError('Gagal memuat data dashboard dari Supabase.');
        } else {
          setOrders((orderData as unknown as OrderRow[]) || []);
          setCustomerCount(cCount ?? 0);
        }
      } catch {
        setError('Konfigurasi Supabase belum diatur di .env.local.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const stats = useMemo(() => {
    const counts: Record<string, number> = {
      Diterima: 0,
      Diproses: 0,
      Dikemas: 0,
      Selesai: 0,
    };
    const serviceMap: Record<string, number> = {};
    let totalValue = 0;
    let activeCount = 0;

    for (const o of orders) {
      if (o.status in counts) counts[o.status]++;
      if (o.status !== 'Selesai') activeCount++;
      totalValue += Number(o.total_harga ?? 0);
      const svc = o.layanan?.nama_layanan || 'Lainnya';
      serviceMap[svc] = (serviceMap[svc] || 0) + 1;
    }

    const totalOrders = orders.length;
    const completionRate =
      totalOrders > 0 ? Math.round((counts.Selesai / totalOrders) * 100) : 0;

    const services = Object.entries(serviceMap)
      .map(([nama, jumlah]) => ({
        nama,
        jumlah,
        pct: totalOrders > 0 ? Math.round((jumlah / totalOrders) * 100) : 0,
      }))
      .sort((a, b) => b.jumlah - a.jumlah)
      .slice(0, 5);

    // 7 hari terakhir (WITA / lokal)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      const label = d.toLocaleDateString('id-ID', { weekday: 'short' });
      const dateLabel = d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
      });
      return { key, label, dateLabel, count: 0 };
    });

    const dayIndex = new Map(days.map((d, i) => [d.key, i]));
    for (const o of orders) {
      const dt = new Date(o.tanggal_masuk);
      if (Number.isNaN(dt.getTime())) continue;
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
        dt.getDate()
      ).padStart(2, '0')}`;
      const idx = dayIndex.get(key);
      if (idx !== undefined) days[idx].count++;
    }

    const maxDayCount = Math.max(1, ...days.map((d) => d.count));

    return {
      counts,
      totalOrders,
      activeCount,
      totalValue,
      completionRate,
      services,
      days,
      maxDayCount,
    };
  }, [orders]);

  // Donut chart math
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = useMemo(() => {
    let offset = 0;
    return STATUS_META.map((m) => {
      const value = stats.counts[m.key] ?? 0;
      const ratio = stats.totalOrders > 0 ? value / stats.totalOrders : 0;
      const dash = ratio * circumference;
      const seg = {
        ...m,
        value,
        pct: Math.round(ratio * 100),
        dash,
        offset,
      };
      offset += dash;
      return seg;
    });
  }, [stats, circumference]);

  const latest = orders.slice(0, 6);
  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="dash-v2">
      {/* Header Banner */}
      <section className="dash-v2-hero">
        <div className="dash-v2-hero-copy">
          <span className="dash-v2-date">
            <i className="fa-regular fa-calendar" /> &nbsp;{todayFormatted}
          </span>
          <h1>Ringkasan Operasional</h1>
          <p>
            Pantau performa pesanan, distribusi layanan, dan progres laundry
            secara real-time dari Supabase.
          </p>
        </div>
        <div className="dash-v2-hero-actions">
          <Link href="/admin/pesanan/tambah" className="btn btn-light">
            <i className="fa-solid fa-plus" /> &nbsp;Tambah Pesanan
          </Link>
          <Link
            href="/admin/pelanggan/tambah"
            className="btn btn-outline-light"
          >
            <i className="fa-solid fa-user-plus" /> &nbsp;Pelanggan Baru
          </Link>
        </div>
      </section>

      {error && (
        <div role="alert" className="app-alert alert-error">
          {error}
        </div>
      )}

      {/* Top KPI Strip */}
      <section className="dash-v2-kpis" aria-label="Ringkasan utama">
        <div className="dash-v2-kpi">
          <div className="dash-v2-kpi-top">
            <span className="dash-v2-kpi-ico is-red">
              <i className="fa-solid fa-bag-shopping" />
            </span>
            <span className="dash-v2-pill is-red">
              {stats.activeCount} aktif
            </span>
          </div>
          <div className="dash-v2-kpi-val">
            {loading ? '…' : stats.totalOrders}
          </div>
          <div className="dash-v2-kpi-label">Total Pesanan</div>
        </div>

        <div className="dash-v2-kpi">
          <div className="dash-v2-kpi-top">
            <span className="dash-v2-kpi-ico is-green">
              <i className="fa-solid fa-circle-check" />
            </span>
            <span className="dash-v2-pill is-green">
              {stats.completionRate}% selesai
            </span>
          </div>
          <div className="dash-v2-kpi-val">
            {loading ? '…' : stats.counts.Selesai}
          </div>
          <div className="dash-v2-kpi-label">Pesanan Selesai</div>
        </div>

        <div className="dash-v2-kpi">
          <div className="dash-v2-kpi-top">
            <span className="dash-v2-kpi-ico is-blue">
              <i className="fa-solid fa-users" />
            </span>
            <span className="dash-v2-pill is-blue">Terdaftar</span>
          </div>
          <div className="dash-v2-kpi-val">
            {loading ? '…' : customerCount}
          </div>
          <div className="dash-v2-kpi-label">Total Pelanggan</div>
        </div>

        <div className="dash-v2-kpi">
          <div className="dash-v2-kpi-top">
            <span className="dash-v2-kpi-ico is-amber">
              <i className="fa-solid fa-receipt" />
            </span>
            <span className="dash-v2-pill is-amber">Akumulasi</span>
          </div>
          <div className="dash-v2-kpi-val dash-v2-kpi-val--sm">
            {loading ? '…' : rupiah(stats.totalValue)}
          </div>
          <div className="dash-v2-kpi-label">Estimasi Nilai Layanan</div>
        </div>
      </section>

      {/* Mini Status Cards */}
      <section className="dash-v2-status-strip" aria-label="Status pesanan">
        {STATUS_META.map((m) => {
          const val = stats.counts[m.key] ?? 0;
          const pct =
            stats.totalOrders > 0
              ? Math.round((val / stats.totalOrders) * 100)
              : 0;
          return (
            <div
              key={m.key}
              className={`dash-v2-mini-card${hoveredStatus === m.key ? ' is-active' : ''}`}
              onMouseEnter={() => setHoveredStatus(m.key)}
              onMouseLeave={() => setHoveredStatus(null)}
            >
              <span
                className="dash-v2-mini-dot"
                style={{ background: m.soft, color: m.color }}
              >
                <i className={`fa-solid ${m.icon}`} />
              </span>
              <div className="dash-v2-mini-info">
                <small>{m.label}</small>
                <strong>{loading ? '…' : val}</strong>
              </div>
              <span
                className="dash-v2-mini-pct"
                style={{ color: m.color, background: m.soft }}
              >
                {pct}%
              </span>
            </div>
          );
        })}
      </section>

      {/* Charts Grid */}
      <section className="dash-v2-charts">
        {/* Bar Chart: 7 Hari Terakhir */}
        <article className="admin-card dash-v2-panel">
          <div className="admin-card-head">
            <div>
              <h2>Tren Pesanan 7 Hari Terakhir</h2>
              <p>Jumlah pesanan masuk per hari</p>
            </div>
            <span className="date-badge">
              {stats.days.reduce((sum, d) => sum + d.count, 0)} pesanan / 7 hari
            </span>
          </div>

          <div className="dash-v2-barchart" role="img" aria-label="Grafik batang pesanan 7 hari terakhir">
            <div className="dash-v2-gridlines" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="dash-v2-bars">
              {stats.days.map((d, idx) => {
                const heightPct =
                  d.count > 0 ? Math.max(12, Math.round((d.count / stats.maxDayCount) * 100)) : 4;
                const isHover = hoveredDay === idx;
                return (
                  <div
                    className="dash-v2-bar-col"
                    key={d.key}
                    onMouseEnter={() => setHoveredDay(idx)}
                    onMouseLeave={() => setHoveredDay(null)}
                  >
                    <div className="dash-v2-bar-track">
                      {isHover && (
                        <div className="dash-v2-tooltip">
                          <strong>{d.count} pesanan</strong>
                          <span>{d.dateLabel}</span>
                        </div>
                      )}
                      <div
                        className={`dash-v2-bar${d.count === 0 ? ' is-empty' : ''}${isHover ? ' is-hover' : ''}`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="dash-v2-bar-label">{d.label}</span>
                    <small className="dash-v2-bar-count">{d.count}</small>
                  </div>
                );
              })}
            </div>
          </div>
        </article>

        {/* Donut Chart: Distribusi Status */}
        <article className="admin-card dash-v2-panel">
          <div className="admin-card-head">
            <div>
              <h2>Distribusi Status</h2>
              <p>Proporsi status seluruh pesanan</p>
            </div>
          </div>

          <div className="dash-v2-donut-wrap">
            <div className="dash-v2-donut">
              <svg viewBox="0 0 150 150" aria-label="Diagram donat status pesanan">
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#EAECF0"
                  strokeWidth="18"
                />
                {stats.totalOrders > 0 &&
                  donutSegments.map((seg) => (
                    <circle
                      key={seg.key}
                      cx="75"
                      cy="75"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={hoveredStatus === seg.key ? 22 : 18}
                      strokeDasharray={`${seg.dash} ${circumference}`}
                      strokeDashoffset={-seg.offset}
                      transform="rotate(-90 75 75)"
                      style={{
                        transition: 'stroke-width 0.2s ease, opacity 0.2s ease',
                        opacity:
                          hoveredStatus && hoveredStatus !== seg.key ? 0.35 : 1,
                        cursor: 'pointer',
                      }}
                      onMouseEnter={() => setHoveredStatus(seg.key)}
                      onMouseLeave={() => setHoveredStatus(null)}
                    />
                  ))}
              </svg>
              <div className="dash-v2-donut-center">
                <strong>
                  {loading
                    ? '…'
                    : hoveredStatus
                      ? stats.counts[hoveredStatus] ?? 0
                      : stats.totalOrders}
                </strong>
                <span>{hoveredStatus || 'Total'}</span>
              </div>
            </div>

            <ul className="dash-v2-legend">
              {donutSegments.map((seg) => (
                <li
                  key={seg.key}
                  className={hoveredStatus === seg.key ? 'is-hover' : undefined}
                  onMouseEnter={() => setHoveredStatus(seg.key)}
                  onMouseLeave={() => setHoveredStatus(null)}
                >
                  <span
                    className="dash-v2-legend-swatch"
                    style={{ background: seg.color }}
                  />
                  <span className="dash-v2-legend-name">{seg.label}</span>
                  <b>{seg.value}</b>
                  <small>{seg.pct}%</small>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </section>

      {/* Bottom Grid: Recent Orders + Top Services */}
      <section className="dash-v2-bottom">
        <article className="admin-card dash-v2-panel">
          <div className="admin-card-head">
            <div>
              <h2>Pesanan Terbaru</h2>
              <p>Terhubung langsung ke database Supabase</p>
            </div>
            <Link className="section-link" href="/admin/pesanan">
              Lihat Semua →
            </Link>
          </div>

          <div className="table-wrap">
            <table className="data-table dash-v2-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Pelanggan</th>
                  <th>Layanan</th>
                  <th>Estimasi</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {latest.map((o) => {
                  const namaPelanggan = o.pelanggan?.nama ?? '–';
                  return (
                    <tr key={o.id_pesanan}>
                      <td className="code-cell">{o.kode_pesanan}</td>
                      <td>
                        <div className="dash-v2-customer">
                          <span className="dash-v2-avatar" aria-hidden="true">
                            {getInitials(namaPelanggan)}
                          </span>
                          <div>
                            <strong>{namaPelanggan}</strong>
                            <small>{waktu(o.tanggal_masuk)}</small>
                          </div>
                        </div>
                      </td>
                      <td>{o.layanan?.nama_layanan ?? '–'}</td>
                      <td className="dash-v2-money">{rupiah(o.total_harga)}</td>
                      <td>
                        <StatusBadge status={o.status} />
                      </td>
                      <td>
                        <Link
                          className="action-link"
                          href={`/admin/pesanan/${o.id_pesanan}`}
                        >
                          Detail →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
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
        </article>

        <article className="admin-card dash-v2-panel">
          <div className="admin-card-head">
            <div>
              <h2>Layanan Terpopuler</h2>
              <p>Berdasarkan jumlah pesanan</p>
            </div>
          </div>

          <div className="dash-v2-services">
            {stats.services.map((s, idx) => (
              <div className="dash-v2-service-item" key={s.nama}>
                <div className="dash-v2-service-head">
                  <span className="dash-v2-service-rank">#{idx + 1}</span>
                  <strong>{s.nama}</strong>
                  <small>
                    {s.jumlah} ({s.pct}%)
                  </small>
                </div>
                <div className="dash-v2-progress">
                  <div
                    className="dash-v2-progress-fill"
                    style={{ width: `${Math.max(4, s.pct)}%` }}
                  />
                </div>
              </div>
            ))}
            {!loading && stats.services.length === 0 && (
              <p className="inline-help">Belum ada data layanan tercatat.</p>
            )}
          </div>

          <div className="divider-line" />

          <div className="dash-v2-quick">
            <h3>Akses Cepat</h3>
            <div className="dash-v2-quick-links">
              <Link href="/admin/notifikasi">
                <i className="fa-solid fa-bell" />
                <span>Pemberitahuan WA</span>
                <em>→</em>
              </Link>
              <Link href="/admin/riwayat">
                <i className="fa-solid fa-clock-rotate-left" />
                <span>Riwayat Status</span>
                <em>→</em>
              </Link>
              <Link href="/cek-status">
                <i className="fa-solid fa-magnifying-glass" />
                <span>Halaman Cek Status</span>
                <em>→</em>
              </Link>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
