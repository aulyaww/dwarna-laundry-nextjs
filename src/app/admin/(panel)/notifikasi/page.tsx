'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { waktu } from '@/lib/format';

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
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);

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
      setFeedback({
        type: 'error',
        text: 'Konfigurasi Supabase belum diatur di .env.local.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotices();
  }, []);

  async function copyMessage(id: number, pesan: string) {
    try {
      await navigator.clipboard.writeText(pesan);
      setCopiedId(id);
      setFeedback({
        type: 'success',
        text: 'Pesan berhasil disalin ke clipboard.',
      });
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setFeedback({
        type: 'error',
        text: 'Gagal menyalin otomatis. Silakan salin manual.',
      });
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
      setFeedback({
        type: 'error',
        text: 'Gagal memperbarui status pemberitahuan.',
      });
    } else {
      setFeedback({
        type: 'success',
        text: 'Pemberitahuan ditandai sudah disalin. Pengiriman WhatsApp tetap dilakukan manual.',
      });
      await loadNotices();
    }
  }

  const disiapkan = rows.filter((r) => r.status_pengiriman === 'Disiapkan').length;

  return (
    <div className="adm-v2">
      <section className="adm-v2-head">
        <div>
          <span className="adm-v2-eyebrow">PESAN WHATSAPP MANUAL</span>
          <h1>Pemberitahuan Selesai</h1>
          <p>Salin teks WhatsApp dan kirim manual kepada pelanggan.</p>
        </div>
        <span className="adm-v2-count is-lg">
          <i className="fa-solid fa-bell" aria-hidden="true" />
          &nbsp; {loading ? '…' : disiapkan} perlu dikirim
        </span>
      </section>

      {feedback && (
        <div
          role="status"
          className={`app-alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
        >
          {feedback.text}
        </div>
      )}

      <div className="adm-v2-info-banner">
        <i className="fa-solid fa-circle-info" aria-hidden="true" />
        <p>
          Ini bukan integrasi WhatsApp otomatis. Status{' '}
          <strong>&quot;Disalin&quot;</strong> hanya catatan internal dan tidak
          membuktikan pesan sudah terkirim.
        </p>
      </div>

      <section className="adm-v2-notice-grid">
        {rows.map((n) => {
          const isReady = n.status_pengiriman === 'Disiapkan';
          return (
            <article className="adm-v2-notice-card" key={n.id_notifikasi}>
              <div className="adm-v2-notice-head">
                <div>
                  <span className="adm-v2-code">
                    {n.pesanan?.kode_pesanan ?? '–'}
                  </span>
                  <h3>{n.pesanan?.pelanggan?.nama ?? '–'}</h3>
                  <small>{waktu(n.dibuat_pada)}</small>
                </div>
                <span
                  className={`adm-v2-notice-pill${isReady ? ' is-ready' : ' is-done'}`}
                >
                  {n.status_pengiriman}
                </span>
              </div>

              <div className="adm-v2-bubble">
                <pre>{n.pesan}</pre>
              </div>

              <div className="adm-v2-notice-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => copyMessage(n.id_notifikasi, n.pesan)}
                >
                  <i
                    className={`fa-solid ${copiedId === n.id_notifikasi ? 'fa-check' : 'fa-copy'}`}
                    aria-hidden="true"
                  />
                  &nbsp;{' '}
                  {copiedId === n.id_notifikasi ? 'Tersalin!' : 'Salin Pesan'}
                </button>

                {isReady && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => markCopied(n.id_notifikasi)}
                  >
                    <i className="fa-solid fa-check-double" aria-hidden="true" />
                    &nbsp; Tandai Sudah Disalin
                  </button>
                )}
              </div>
            </article>
          );
        })}

        {!loading && rows.length === 0 && (
          <div className="adm-v2-card adm-v2-card-pad adm-v2-empty-cell">
            <i className="fa-regular fa-bell-slash" aria-hidden="true" />
            <p>
              Belum ada pemberitahuan. Pesan akan otomatis disiapkan saat status
              pesanan diperbarui menjadi <strong>Selesai</strong>.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
