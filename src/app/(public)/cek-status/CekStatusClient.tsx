'use client';

import Link from 'next/link';
import { useState, FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';
import { FOTO_PER_LAYANAN, STATUS_LIST } from '@/lib/constants';
import { waktu } from '@/lib/format';
import StatusBadge from '@/components/StatusBadge';

type TrackingResult = {
  kode_pesanan: string;
  status: string;
  tanggal_masuk: string;
  estimasi_selesai: string | null;
  pelanggan: string;
  nama_layanan: string;
};

const STAGE_META = [
  {
    key: 'Diterima',
    icon: 'fa-clipboard-check',
    hint: 'Pesanan masuk & didata',
  },
  {
    key: 'Diproses',
    icon: 'fa-gears',
    hint: 'Sedang dicuci & dirawat',
  },
  {
    key: 'Dikemas',
    icon: 'fa-box',
    hint: 'Rapi & siap dikemas',
  },
  {
    key: 'Selesai',
    icon: 'fa-circle-check',
    hint: 'Siap diambil di outlet',
  },
] as const;

export default function CekStatusClient() {
  const [kode, setKode] = useState('');
  const [nomor, setNomor] = useState('');
  const [order, setOrder] = useState<TrackingResult | null>(null);
  const [message, setMessage] = useState('');
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSearched(true);
    setOrder(null);
    setMessage('');

    const cleanCode = kode.trim();
    const cleanWa = nomor.trim();

    if (
      !/^[A-Za-z0-9-]{4,30}$/.test(cleanCode) ||
      !/^\+?[0-9]{9,16}$/.test(cleanWa)
    ) {
      setMessage('Masukkan kode pesanan dan nomor WhatsApp yang valid.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc('cek_status_pesanan', {
        p_kode: cleanCode,
        p_whatsapp: cleanWa,
      });

      if (error) {
        setMessage('Gagal mengecek status. Pastikan koneksi Supabase aktif.');
      } else if (!data || data.length === 0) {
        setMessage(
          'Pesanan tidak ditemukan. Pastikan kode dan nomor WhatsApp sama seperti data dari laundry.'
        );
      } else {
        setOrder(data[0] as TrackingResult);
      }
    } catch {
      setMessage(
        'Konfigurasi Supabase belum diatur. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.'
      );
    } finally {
      setLoading(false);
    }
  }

  const foto = order
    ? FOTO_PER_LAYANAN[order.nama_layanan.toLowerCase().trim()]
    : undefined;
  const currentPos = order
    ? STATUS_LIST.indexOf(order.status as (typeof STATUS_LIST)[number])
    : -1;
  const progressPct =
    currentPos >= 0 ? (currentPos / (STATUS_LIST.length - 1)) * 100 : 0;

  return (
    <div className="track-v2">
      {/* HERO */}
      <section className="track-v2-hero">
        <div
          className="track-v2-hero-bg"
          role="img"
          aria-label="Banner pelacakan status laundry dWarna"
        />
        <div className="track-v2-hero-overlay" />
        <div className="track-v2-hero-ring r1" aria-hidden="true" />
        <div className="track-v2-hero-ring r2" aria-hidden="true" />

        <div className="container track-v2-hero-inner">
          <span className="track-v2-kicker anim-fade-up">
            <span className="track-v2-live-dot" aria-hidden="true" />
            TRACKING PESANAN
          </span>
          <h1 className="anim-fade-up delay-1">Cek Status Laundry</h1>
          <p className="anim-fade-up delay-2">
            Masukkan kode pesanan serta nomor WhatsApp yang terdaftar untuk
            melihat proses laundry Anda secara real-time.
          </p>

          <form
            className="track-v2-form anim-fade-up delay-3"
            onSubmit={handleSubmit}
          >
            <div className="track-v2-input-wrap">
              <i className="fa-solid fa-hashtag" aria-hidden="true" />
              <label className="sr-only" htmlFor="kode">
                Kode Pesanan
              </label>
              <input
                id="kode"
                name="kode"
                type="text"
                maxLength={30}
                required
                placeholder="Kode pesanan (cth: DW0001)"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
              />
            </div>

            <div className="track-v2-input-divider" aria-hidden="true" />

            <div className="track-v2-input-wrap">
              <i className="fa-brands fa-whatsapp" aria-hidden="true" />
              <label className="sr-only" htmlFor="nomor">
                Nomor WhatsApp
              </label>
              <input
                id="nomor"
                name="nomor"
                type="tel"
                required
                maxLength={20}
                placeholder="Nomor WhatsApp terdaftar"
                value={nomor}
                onChange={(e) => setNomor(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="track-v2-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="track-v2-spinner" aria-hidden="true" />
                  Mencari...
                </>
              ) : (
                <>
                  <i
                    className="fa-solid fa-magnifying-glass"
                    aria-hidden="true"
                  />
                  Cek Status
                </>
              )}
            </button>
          </form>

          <small className="track-v2-help anim-fade-up delay-4">
            <i className="fa-solid fa-shield-halved" aria-hidden="true" />
            &nbsp; Tanpa login. Hasil hanya ditampilkan jika kode dan nomor
            WhatsApp cocok.
          </small>
        </div>
      </section>

      {/* BODY */}
      <div className="container track-v2-body" id="hasil-status">
        {/* Error State */}
        {message && (
          <div role="status" className="track-v2-alert is-error">
            <span className="track-v2-alert-ico" aria-hidden="true">
              <i className="fa-solid fa-circle-exclamation" />
            </span>
            <div>
              <strong>Belum bisa menampilkan pesanan</strong>
              <p>{message}</p>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="track-v2-skeleton" aria-live="polite">
            <div className="track-v2-skel-card">
              <div className="track-v2-skel-box is-photo" />
              <div className="track-v2-skel-lines">
                <div className="track-v2-skel-line w-40" />
                <div className="track-v2-skel-line w-80" />
                <div className="track-v2-skel-line w-60" />
              </div>
            </div>
          </div>
        )}

        {/* Result */}
        {!loading && order && (
          <div className="track-v2-result" key={order.kode_pesanan}>
            {/* Detail Card */}
            <article className="track-v2-detail-card">
              <div className="track-v2-photo">
                {foto ? (
                  <img
                    src={`/images/mitra/${foto}`}
                    alt={`Layanan ${order.nama_layanan}`}
                  />
                ) : (
                  <div className="track-v2-photo-fallback" aria-hidden="true">
                    <i className="fa-solid fa-shirt" />
                  </div>
                )}
                <span className="track-v2-service-pill">
                  {order.nama_layanan}
                </span>
              </div>

              <div className="track-v2-detail-info">
                <div className="track-v2-detail-head">
                  <div>
                    <span className="track-v2-code-chip">
                      {order.kode_pesanan}
                    </span>
                    <h2>Detail Pesanan</h2>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                <div className="track-v2-kv">
                  <div className="track-v2-kv-item">
                    <small>
                      <i className="fa-regular fa-user" aria-hidden="true" />{' '}
                      Nama Pelanggan
                    </small>
                    <b>{order.pelanggan}</b>
                  </div>
                  <div className="track-v2-kv-item">
                    <small>
                      <i className="fa-solid fa-shirt" aria-hidden="true" />{' '}
                      Layanan
                    </small>
                    <b>{order.nama_layanan}</b>
                  </div>
                  <div className="track-v2-kv-item">
                    <small>
                      <i
                        className="fa-regular fa-calendar"
                        aria-hidden="true"
                      />{' '}
                      Tanggal Masuk
                    </small>
                    <b>{waktu(order.tanggal_masuk)}</b>
                  </div>
                  <div className="track-v2-kv-item">
                    <small>
                      <i className="fa-regular fa-clock" aria-hidden="true" />{' '}
                      Perkiraan Selesai
                    </small>
                    <b>{waktu(order.estimasi_selesai)}</b>
                  </div>
                </div>
              </div>
            </article>

            {/* Progress Timeline */}
            <section className="track-v2-stage-card">
              <div className="track-v2-stage-head">
                <div>
                  <h2>Tahapan Proses Laundry</h2>
                  <p>
                    Progres saat ini:{' '}
                    <strong>{order.status}</strong> ({currentPos + 1} dari{' '}
                    {STATUS_LIST.length} tahap)
                  </p>
                </div>
                <span className="track-v2-pct-pill">
                  {Math.round(progressPct)}%
                </span>
              </div>

              <div className="track-v2-stepper">
                <div className="track-v2-stepper-track" aria-hidden="true">
                  <div
                    className="track-v2-stepper-fill"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {STAGE_META.map((stage, i) => {
                  const isDone = i < currentPos;
                  const isCurrent = i === currentPos;
                  const isReached = i <= currentPos;
                  return (
                    <div
                      key={stage.key}
                      className={`track-v2-phase${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`}
                    >
                      <span className="track-v2-phase-node" aria-hidden="true">
                        <i
                          className={`fa-solid ${isDone ? 'fa-check' : stage.icon}`}
                        />
                      </span>
                      <div className="track-v2-phase-copy">
                        <b>{stage.key}</b>
                        <small>
                          {isReached ? stage.hint : 'Menunggu giliran'}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* Initial Guide (Before Search) */}
        {!loading && !message && !searched && (
          <section className="track-v2-guide" aria-label="Panduan cek status">
            <div className="track-v2-guide-card">
              <span className="track-v2-guide-ico" aria-hidden="true">
                <i className="fa-solid fa-receipt" />
              </span>
              <b>1. Siapkan Kode Pesanan</b>
              <p>
                Lihat kode unik pada nota atau pesan WhatsApp dari dWarna
                Laundry (contoh: <strong>DW0001</strong>).
              </p>
            </div>
            <div className="track-v2-guide-card">
              <span className="track-v2-guide-ico" aria-hidden="true">
                <i className="fa-brands fa-whatsapp" />
              </span>
              <b>2. Verifikasi WhatsApp</b>
              <p>
                Masukkan nomor WhatsApp yang sama seperti saat pendaftaran agar
                privasi data tetap terjaga.
              </p>
            </div>
            <div className="track-v2-guide-card">
              <span className="track-v2-guide-ico" aria-hidden="true">
                <i className="fa-solid fa-list-check" />
              </span>
              <b>3. Pantau Tahapan Live</b>
              <p>
                Status tampil real-time mulai dari Diterima, Diproses, Dikemas,
                hingga Selesai siap diambil.
              </p>
            </div>
          </section>
        )}

        {/* Support Strip */}
        <section className="track-v2-support">
          <div>
            <h3>Lupa kode pesanan atau butuh bantuan?</h3>
            <p>
              Hubungi tim dWarna Laundry melalui WhatsApp dan kami akan bantu
              mengecek pesanan Anda.
            </p>
          </div>
          <div className="track-v2-support-actions">
            <a
              href="https://wa.me/6285246299949"
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true" />
              &nbsp; Chat WhatsApp
            </a>
            <Link href="/cara-order" className="btn btn-secondary">
              Lihat Cara Order
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
