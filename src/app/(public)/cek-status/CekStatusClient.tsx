'use client';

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

  return (
    <>
      <section className="track-hero">
        <div className="container track-hero-inner">
          <div className="track-sparkle">✦</div>
          <span className="hero-kicker">TRACKING PESANAN</span>
          <h1>Cek Status Laundry</h1>
          <p>
            Masukkan kode pesanan serta WhatsApp yang terdaftar untuk melihat
            proses laundry.
          </p>
          <form className="tracking-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="kode">
              Kode Pesanan
            </label>
            <input
              id="kode"
              name="kode"
              type="text"
              maxLength={30}
              required
              placeholder="Contoh: DW0001"
              value={kode}
              onChange={(e) => setKode(e.target.value)}
            />
            <label className="sr-only" htmlFor="nomor">
              Nomor WhatsApp
            </label>
            <input
              id="nomor"
              name="nomor"
              type="tel"
              required
              maxLength={20}
              placeholder="Nomor WhatsApp untuk verifikasi"
              value={nomor}
              onChange={(e) => setNomor(e.target.value)}
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Mencari...' : '⌕  Cek Status'}
            </button>
          </form>
          <small className="tracking-help">
            Tanpa login. Hasil hanya ditampilkan jika kode dan nomor WhatsApp
            cocok.
          </small>
        </div>
      </section>

      <div className="container track-body" id="hasil-status">
        {message && (
          <div role="status" className="app-alert alert-error">
            {message}
          </div>
        )}
        {!message && !searched && (
          <div className="app-alert alert-info">
            Status pesanan akan tampil setelah kamu memasukkan kode dan nomor
            WhatsApp yang sesuai.
          </div>
        )}

        {order && (
          <>
            <div className="tracking-detail">
              <div
                className="tracking-photo"
                style={{
                  background: foto
                    ? `url('/images/mitra/${foto}') center / cover no-repeat`
                    : '#f4eeee',
                }}
              />
              <div className="tracking-info">
                <h3>
                  Detail Pesanan <StatusBadge status={order.status} />
                </h3>
                <div className="kv-grid">
                  <span>
                    Kode Pesanan<b>{order.kode_pesanan}</b>
                  </span>
                  <span>
                    Nama Pelanggan<b>{order.pelanggan}</b>
                  </span>
                  <span>
                    Layanan<b>{order.nama_layanan}</b>
                  </span>
                  <span>
                    Masuk<b>{waktu(order.tanggal_masuk)}</b>
                  </span>
                  <span>
                    Perkiraan Selesai<b>{waktu(order.estimasi_selesai)}</b>
                  </span>
                </div>
              </div>
            </div>

            <div className="tracking-stage">
              <h3>Status Laundry</h3>
              <div className="status-timeline">
                {STATUS_LIST.map((state, i) => (
                  <div
                    className={`phase${i <= currentPos ? ' done' : ''}`}
                    key={state}
                  >
                    <span>{i <= currentPos ? '✓' : '◌'}</span>
                    <b>{state}</b>
                    <small>
                      {i <= currentPos ? 'Tahap tercapai' : 'Menunggu'}
                    </small>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
