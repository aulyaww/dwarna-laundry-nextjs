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
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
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

      setFeedback({ type: 'success', text: 'Status pesanan berhasil diperbarui.' });
      await loadData();
    } catch {
      setFeedback({ type: 'error', text: 'Gagal memperbarui status.' });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="admin-card">
        <p>Memuat detail pesanan...</p>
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

  return (
    <>
      <div className="admin-page-title">
        <div>
          <h1>Detail Pesanan</h1>
          <p>Informasi dan perubahan status pesanan.</p>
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

      <div
        className="page-quick-action"
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: 20,
          flexWrap: 'wrap',
        }}
      >
        <Link className="section-link" href="/admin/pesanan">
          ← Kembali ke Pesanan
        </Link>
      </div>

      <div className="detail-grid">
        <section className="admin-card">
          <div className="admin-card-head">
            <h2>{order.kode_pesanan}</h2>
            <StatusBadge status={order.status} />
          </div>
          <h3>Data Pelanggan</h3>
          <div className="kv-grid app-kv">
            <span>
              Nama<b>{order.pelanggan?.nama ?? '–'}</b>
            </span>
            <span>
              WhatsApp<b>{order.pelanggan?.no_whatsapp ?? '–'}</b>
            </span>
          </div>
          <div className="divider-line" />
          <h3>Detail Laundry</h3>
          <div className="kv-grid app-kv">
            <span>
              Layanan<b>{order.layanan?.nama_layanan ?? '–'}</b>
            </span>
            <span>
              Jumlah
              <b>
                {order.jumlah} {order.layanan?.satuan ?? ''}
              </b>
            </span>
            <span>
              Estimasi harga layanan<b>{rupiah(order.total_harga)}</b>
            </span>
            <span>
              Tanggal Masuk<b>{waktu(order.tanggal_masuk)}</b>
            </span>
            <span>
              Estimasi Selesai<b>{waktu(order.estimasi_selesai)}</b>
            </span>
          </div>
          <div className="divider-line" />
          <h3>Catatan</h3>
          <p style={{ whiteSpace: 'pre-wrap' }}>
            {order.catatan || 'Tidak ada catatan.'}
          </p>
        </section>

        <aside className="admin-card detail-aside">
          <h2>Perbarui Status Laundry</h2>
          <p className="inline-help">
            Perubahan status tersimpan ke database dan muncul di halaman cek
            status pelanggan.
          </p>
          <form onSubmit={handleUpdate}>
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
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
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
            <i className="fa-solid fa-receipt" />
            Lihat Nota
          </Link>

          <div className="divider-line" />

          <h2>Riwayat Proses</h2>
          <ul className="history-list">
            {history.map((s) => (
              <li key={s.id_riwayat}>
                <strong>{s.status_baru}</strong>
                <small>{waktu(s.berubah_pada)} • Admin</small>
              </li>
            ))}
          </ul>
          {history.length === 0 && <p>Belum ada riwayat.</p>}
        </aside>
      </div>
    </>
  );
}
