'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type NoticeRow = {
  id_notifikasi: number;
  pesan: string;
  status_pengiriman: string;
  dibuat_pada: string;
  pesanan: {
    kode_pesanan: string;
    pelanggan: { nama: string } | null;
  } | null;
};

export default function NotifikasiPage() {
  const [rows, setRows] = useState<NoticeRow[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadNotices() {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('notifikasi')
        .select(
          'id_notifikasi, pesan, status_pengiriman, dibuat_pada, pesanan(kode_pesanan, pelanggan(nama))'
        )
        .order('id_notifikasi', { ascending: false })
        .limit(100);

      if (error) {
        setFeedback({ type: 'error', text: 'Gagal memuat pemberitahuan.' });
      } else {
        setRows((data as unknown as NoticeRow[]) || []);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Konfigurasi Supabase belum diatur di .env.local.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotices();
  }, []);

  async function copyMessage(pesan: string) {
    try {
      await navigator.clipboard.writeText(pesan);
      setFeedback({ type: 'success', text: 'Pesan berhasil disalin ke clipboard.' });
    } catch {
      setFeedback({ type: 'error', text: 'Gagal menyalin otomatis. Silakan salin manual.' });
    }
  }

  async function markCopied(id: number) {
    const supabase = createClient();
    const { error } = await supabase
      .from('notifikasi')
      .update({ status_pengiriman: 'Disalin' })
      .eq('id_notifikasi', id)
      .eq('status_pengiriman', 'Disiapkan');
    if (error) {
      setFeedback({ type: 'error', text: 'Gagal memperbarui status pemberitahuan.' });
    } else {
      setFeedback({
        type: 'success',
        text: 'Pemberitahuan ditandai sudah disalin. Pengiriman WhatsApp tetap dilakukan manual.',
      });
      await loadNotices();
    }
  }

  return (
    <>
      <div className="admin-page-title">
        <div>
          <h1>Pemberitahuan Selesai</h1>
          <p>Salin teks WhatsApp dan kirim manual kepada pelanggan.</p>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`app-alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
        >
          {feedback.text}
        </div>
      )}

      <section className="admin-card">
        <h2>Pesan yang Disiapkan</h2>
        <p className="inline-help">
          Ini bukan integrasi WhatsApp otomatis. Status &quot;Disalin&quot;
          hanya catatan internal dan tidak membuktikan pesan sudah terkirim.
        </p>

        {rows.map((n) => (
          <article className="notice-item" key={n.id_notifikasi}>
            <div className="notice-head">
              <strong>
                {n.pesanan?.kode_pesanan ?? '–'} •{' '}
                {n.pesanan?.pelanggan?.nama ?? '–'}
              </strong>
              <span className="date-badge">{n.status_pengiriman}</span>
            </div>
            <textarea readOnly rows={4} value={n.pesan} />
            <div className="notice-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => copyMessage(n.pesan)}
              >
                Salin Pesan
              </button>
              {n.status_pengiriman === 'Disiapkan' && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => markCopied(n.id_notifikasi)}
                >
                  Tandai Sudah Disalin
                </button>
              )}
            </div>
          </article>
        ))}

        {!loading && rows.length === 0 && (
          <p>
            Belum ada pemberitahuan. Pesan akan disiapkan saat status pesanan
            diperbarui menjadi Selesai.
          </p>
        )}
      </section>
    </>
  );
}
