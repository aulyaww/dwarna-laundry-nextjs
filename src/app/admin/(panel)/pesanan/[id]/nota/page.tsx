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
      <div className="adm-v2">
        <section className="adm-v2-card adm-v2-card-pad">
          <p>Memuat nota pesanan...</p>
        </section>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="adm-v2">
        <section className="adm-v2-card adm-v2-card-pad">
          <p>Pesanan tidak ditemukan.</p>
          <Link className="section-link" href="/admin/pesanan">
            ← Kembali ke daftar pesanan
          </Link>
        </section>
      </div>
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
    <div className="adm-v2">
      <section className="adm-v2-head">
        <div>
          <span className="adm-v2-eyebrow">NOTA PESANAN</span>
          <h1>{order.kode_pesanan}</h1>
          <p>Rincian nota siap disalin atau dikirim manual ke WhatsApp.</p>
        </div>
        <Link className="btn btn-secondary" href={`/admin/pesanan/${id}`}>
          ← Kembali ke Detail
        </Link>
      </section>

      <section className="adm-v2-receipt-wrap">
        <div className="adm-v2-receipt">
          <div className="adm-v2-receipt-head">
            <img src="/images/logo/logo-mitra.jpg" alt="Logo dWarna" />
            <div>
              <strong>dWarna Laundry Palopo</strong>
              <small>Nota Digital Pesanan</small>
            </div>
          </div>

          <pre className="adm-v2-receipt-body">{notaText}</pre>

          <div className="adm-v2-receipt-actions">
            <button type="button" className="btn" onClick={handleCopy}>
              <i className="fa-solid fa-copy" aria-hidden="true" />
              &nbsp; Salin Nota
            </button>

            {waValid ? (
              <a
                href={waLink}
                className="btn adm-v2-wa-btn"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fa-brands fa-whatsapp" aria-hidden="true" />
                &nbsp; Kirim via WhatsApp
              </a>
            ) : (
              <p className="inline-help">
                Nomor WhatsApp pelanggan tidak valid.
              </p>
            )}
          </div>

          {copyMsg && (
            <div role="status" className="app-alert alert-success" style={{ marginTop: 14 }}>
              {copyMsg}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
