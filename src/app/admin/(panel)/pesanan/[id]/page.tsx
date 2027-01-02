'use client';

export const runtime = 'edge';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState, FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';
import { STATUS_LIST } from '@/lib/constants';
import { buildSelesaiMessage, rupiah, waktu } from '@/lib/format';
import StatusBadge from '@/components/StatusBadge';

type OrderDetail = {
  id_pesanan: number;
  kode_pesanan: string;
  jumlah: number;
  total_harga: number;
  tanggal_masuk: string;
  estimasi_selesai: string | null;
  status: string;
  catatan: string | null;
  pelanggan: { nama: string; no_whatsapp: string; alamat: string | null } | null;
  layanan: { nama_layanan: string; satuan: string; harga_satuan: number } | null;
};

type HistoryRow = {
  id_riwayat: number;
  status_baru: string;
  berubah_pada: string;
};

export default function DetailPesananPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [newStatus, setNewStatus] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    try {
      const supabase = createClient();
      const [{ data: oData, error: oErr }, { data: hData }] = await Promise.all([
        supabase
          .from('pesanan')
          .select(
            'id_pesanan, kode_pesanan, jumlah, total_harga, tanggal_masuk, estimasi_selesai, status, catatan, pelanggan(nama, no_whatsapp, alamat), layanan(nama_layanan, satuan, harga_satuan)'
          )
          .eq('id_pesanan', id)
          .single(),
        supabase
          .from('riwayat_status')
          .select('id_riwayat, status_baru, berubah_pada')
          .eq('id_pesanan', id)
          .order('berubah_pada', { ascending: false })
          .order('id_riwayat', { ascending: false }),
      ]);

      if (oErr || !oData) {
        setOrder(null);
      } else {
        const od = oData as unknown as OrderDetail;
        setOrder(od);
        setNewStatus(od.status);
      }
      setHistory((hData as HistoryRow[]) || []);
    } catch {
      setFeedback({ type: 'error', text: 'Konfigurasi Supabase belum diatur.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (Number.isFinite(id) && id > 0) loadData();
    else setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleUpdate(e: FormEvent) {
    e.preventDefault();
    if (!order) return;
    setFeedback(null);
    if (newStatus === order.status) {
      setFeedback({ type: 'error', text: 'Status pesanan belum berubah.' });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { error: uErr } = await supabase
        .from('pesanan')
        .update({ status: newStatus })
        .eq('id_pesanan', id);
      if (uErr) {
        setFeedback({ type: 'error', text: 'Gagal memperbarui status.' });
        setSaving(false);
        return;
      }

      await supabase.from('riwayat_status').insert({
        id_pesanan: id,
        id_pengelola: user?.id ?? null,
        status_baru: newStatus,
      });

      if (newStatus === 'Selesai') {
        const message = buildSelesaiMessage(
          order.pelanggan?.nama ?? 'Pelanggan',
          order.kode_pesanan
        );
        await supabase.from('notifikasi').insert({
          id_pesanan: id,
          id_pengelola: user?.id ?? null,
          kanal: 'WhatsApp',
          pesan: message,
          status_pengiriman: 'Disiapkan',
        });
      }

      setFeedback({
        type: 'success',
        text: 'Status pesanan berhasil diperbarui.',
      });
      await loadData();
    } catch {
      setFeedback({ type: 'error', text: 'Gagal memperbarui status.' });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="adm-v2">
        <section className="adm-v2-card adm-v2-card-pad">
          <p>Memuat detail pesanan...</p>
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

  const currentPos = STATUS_LIST.indexOf(
    order.status as (typeof STATUS_LIST)[number]
  );

  return (
    <div className="adm-v2">
      <section className="adm-v2-head">
        <div>
          <span className="adm-v2-eyebrow">DETAIL PESANAN</span>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {order.kode_pesanan}
            <StatusBadge status={order.status} />
          </h1>
          <p>Informasi lengkap dan pembaruan status pesanan pelanggan.</p>
        </div>
        <div className="adm-v2-head-actions">
          <Link href={`/admin/pesanan/${id}/nota`} className="btn">
            <i className="fa-solid fa-receipt" aria-hidden="true" />
            &nbsp; Lihat Nota
          </Link>
          <Link className="btn btn-secondary" href="/admin/pesanan">
            ← Kembali
          </Link>
        </div>
      </section>

      {feedback && (
        <div
          role="status"
          className={`app-alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
        >
          {feedback.text}
        </div>
      )}

      {/* Mini Progress Stepper */}
      <section className="adm-v2-card adm-v2-card-pad">
        <div className="adm-v2-mini-stepper">
          {STATUS_LIST.map((st, idx) => {
            const done = idx <= currentPos;
            return (
              <div
                key={st}
                className={`adm-v2-step-node${done ? ' is-done' : ''}`}
              >
                <span className="adm-v2-step-dot" aria-hidden="true">
                  {done ? <i className="fa-solid fa-check" /> : idx + 1}
                </span>
                <b>{st}</b>
              </div>
            );
          })}
        </div>
      </section>

      <div className="adm-v2-split">
        <section className="adm-v2-card adm-v2-card-pad">
          <h2 className="adm-v2-section-title">Data Pelanggan</h2>
          <div className="adm-v2-kv">
            <div>
              <small>Nama Pelanggan</small>
              <b>{order.pelanggan?.nama ?? '–'}</b>
            </div>
            <div>
              <small>Nomor WhatsApp</small>
              <b>{order.pelanggan?.no_whatsapp ?? '–'}</b>
            </div>
          </div>

          <div className="divider-line" />

          <h2 className="adm-v2-section-title">Detail Laundry</h2>
          <div className="adm-v2-kv">
            <div>
              <small>Layanan</small>
              <b>{order.layanan?.nama_layanan ?? '–'}</b>
            </div>
            <div>
              <small>Jumlah</small>
              <b>
                {order.jumlah} {order.layanan?.satuan ?? ''}
              </b>
            </div>
            <div>
              <small>Estimasi Harga Layanan</small>
              <b className="adm-v2-price">{rupiah(order.total_harga)}</b>
            </div>
            <div>
              <small>Tanggal Masuk</small>
              <b>{waktu(order.tanggal_masuk)}</b>
            </div>
            <div>
              <small>Estimasi Selesai</small>
              <b>{waktu(order.estimasi_selesai)}</b>
            </div>
          </div>

          <div className="divider-line" />

          <h2 className="adm-v2-section-title">Catatan</h2>
          <p className="adm-v2-note">
            {order.catatan || 'Tidak ada catatan khusus.'}
          </p>
        </section>

        <aside className="adm-v2-card adm-v2-card-pad">
          <h2 className="adm-v2-section-title">Perbarui Status Laundry</h2>
          <p className="inline-help">
            Perubahan tersimpan ke database dan langsung tampil pada halaman cek
            status pelanggan.
          </p>
          <form onSubmit={handleUpdate} style={{ marginTop: 12 }}>
            <div className="form-field">
              <label htmlFor="status">Pilih Status</label>
              <select
                id="status"
                required
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                {STATUS_LIST.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>
            <button
              className="btn login-submit"
              type="submit"
              disabled={saving}
            >
              <i className="fa-solid fa-floppy-disk" aria-hidden="true" />
              &nbsp; {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </form>

          <Link
            href={`/admin/pesanan/${id}/nota`}
            className="btn btn-secondary"
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 8,
              width: '100%',
              marginTop: 12,
            }}
          >
            <i className="fa-solid fa-receipt" aria-hidden="true" />
            Lihat Nota &amp; Kirim WA
          </Link>

          <div className="divider-line" />

          <h2 className="adm-v2-section-title">Riwayat Proses</h2>
          <ul className="adm-v2-timeline">
            {history.map((s) => (
              <li key={s.id_riwayat}>
                <span className="adm-v2-tl-dot" aria-hidden="true" />
                <div>
                  <strong>{s.status_baru}</strong>
                  <small>{waktu(s.berubah_pada)} • Admin</small>
                </div>
              </li>
            ))}
          </ul>
          {history.length === 0 && (
            <p className="inline-help">Belum ada riwayat.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
