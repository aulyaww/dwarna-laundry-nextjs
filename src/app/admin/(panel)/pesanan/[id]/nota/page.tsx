'use client';

export const runtime = 'edge';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { buildNotaText, normalizeWhatsApp } from '@/lib/format';

type OrderNota = {
  id_pesanan: number;
  kode_pesanan: string;
  jumlah: number;
  total_harga: number;
  tanggal_masuk: string;
  estimasi_selesai: string | null;
  catatan: string | null;
  pelanggan: { nama: string; no_whatsapp: string } | null;
  layanan: { nama_layanan: string; satuan: string } | null;
};

export default function NotaPesananPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [order, setOrder] = useState<OrderNota | null>(null);
  const [loading, setLoading] = useState(true);
  const [copyMsg, setCopyMsg] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('pesanan')
          .select(
            'id_pesanan, kode_pesanan, jumlah, total_harga, tanggal_masuk, estimasi_selesai, catatan, pelanggan(nama, no_whatsapp), layanan(nama_layanan, satuan)'
          )
          .eq('id_pesanan', id)
          .single();
        setOrder((data as unknown as OrderNota) || null);
      } finally {
        setLoading(false);
      }
    }
    if (Number.isFinite(id) && id > 0) load();
    else setLoading(false);
  }, [id]);

  if (loading) {
    return (
      <section className="admin-card">
        <p>Memuat nota pesanan...</p>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="admin-card">
        <p>Pesanan tidak ditemukan.</p>
        <Link className="section-link" href="/admin/pesanan">
          ← Kembali ke daftar pesanan
        </Link>
      </section>
    );
  }

  const notaText = buildNotaText({
    kode_pesanan: order.kode_pesanan,
    tanggal_masuk: order.tanggal_masuk,
    pelanggan_nama: order.pelanggan?.nama ?? '-',
    no_whatsapp: order.pelanggan?.no_whatsapp ?? '-',
    nama_layanan: order.layanan?.nama_layanan ?? '-',
    jumlah: order.jumlah,
    satuan: order.layanan?.satuan ?? '',
    total_harga: order.total_harga,
    estimasi_selesai: order.estimasi_selesai,
    catatan: order.catatan,
  });

  const waDigits = normalizeWhatsApp(order.pelanggan?.no_whatsapp ?? '');
  const waValid = /^62[0-9]{8,13}$/.test(waDigits);
  const waLink = `https://wa.me/${waDigits}?text=${encodeURIComponent(notaText)}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(notaText);
      setCopyMsg(
        'Nota berhasil disalin! Silakan tempel ke WhatsApp pelanggan.'
      );
    } catch {
      setCopyMsg(
        'Gagal menyalin otomatis. Silakan salin teks nota secara manual.'
      );
    }
  }

  return (
    <>
      <div className="admin-page-title">
        <div>
          <h1>Nota Pesanan</h1>
          <p>Rincian nota berdasarkan data pesanan.</p>
        </div>
      </div>

      <div className="page-quick-action">
        <Link className="section-link" href={`/admin/pesanan/${id}`}>
          ← Kembali ke Detail Pesanan
        </Link>
      </div>

      <section className="admin-card form-width">
        <h2>Nota Pesanan</h2>
        <pre
          style={{
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            fontFamily: 'inherit',
            lineHeight: 1.8,
          }}
        >
          {notaText}
        </pre>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
          <button type="button" className="btn" onClick={handleCopy}>
            <i className="fa-solid fa-copy" /> Salin Nota
          </button>

          {waValid ? (
            <a
              href={waLink}
              className="btn"
              style={{ background: '#16834a' }}
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fa-brands fa-whatsapp" /> Kirim via WhatsApp
            </a>
          ) : (
            <p className="inline-help">Nomor WhatsApp pelanggan tidak valid.</p>
          )}
        </div>

        {copyMsg && (
          <p className="inline-help" role="status" style={{ marginTop: 10 }}>
            {copyMsg}
          </p>
        )}
      </section>
    </>
  );
}
