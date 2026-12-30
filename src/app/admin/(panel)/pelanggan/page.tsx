'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';

type PelangganRow = {
  id_pelanggan: number;
  nama: string;
  no_whatsapp: string;
  alamat: string | null;
  jumlah_pesanan: number;
};

export default function PelangganPage() {
  const [customers, setCustomers] = useState<PelangganRow[]>([]);
  const [search, setSearch] = useState('');
  const [editItem, setEditItem] = useState<PelangganRow | null>(null);
  const [editNama, setEditNama] = useState('');
  const [editWa, setEditWa] = useState('');
  const [editAlamat, setEditAlamat] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadCustomers() {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('pelanggan')
        .select('id_pelanggan, nama, no_whatsapp, alamat, pesanan(count)')
        .order('id_pelanggan', { ascending: false });

      if (error) {
        setFeedback({ type: 'error', text: 'Gagal memuat data pelanggan.' });
      } else {
        const mapped = ((data || []) as Array<{
          id_pelanggan: number;
          nama: string;
          no_whatsapp: string;
          alamat: string | null;
          pesanan: Array<{ count: number }>;
        }>).map((p) => ({
          id_pelanggan: p.id_pelanggan,
          nama: p.nama,
          no_whatsapp: p.no_whatsapp,
          alamat: p.alamat,
          jumlah_pesanan: p.pesanan?.[0]?.count ?? 0,
        }));
        setCustomers(mapped);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Konfigurasi Supabase belum diatur di .env.local.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.nama.toLowerCase().includes(q) ||
        c.no_whatsapp.toLowerCase().includes(q) ||
        (c.alamat ?? '').toLowerCase().includes(q)
    );
  }, [customers, search]);

  function startEdit(p: PelangganRow) {
    setEditItem(p);
    setEditNama(p.nama);
    setEditWa(p.no_whatsapp);
    setEditAlamat(p.alamat ?? '');
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editItem) return;
    setFeedback(null);

    const nama = editNama.trim();
    const wa = editWa.trim();
    const alamat = editAlamat.trim();

    if (nama.length < 2 || nama.length > 100) {
      setFeedback({ type: 'error', text: 'Nama harus berisi 2 sampai 100 karakter.' });
      return;
    }
    if (!/^\+?[0-9]{9,16}$/.test(wa)) {
      setFeedback({ type: 'error', text: 'Nomor WhatsApp harus 9–16 digit dan boleh diawali +.' });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('pelanggan')
        .update({ nama, no_whatsapp: wa, alamat: alamat || null })
        .eq('id_pelanggan', editItem.id_pelanggan);

      if (error) {
        setFeedback({ type: 'error', text: 'Perubahan belum tersimpan. Silakan coba lagi.' });
      } else {
        setFeedback({ type: 'success', text: 'Data pelanggan berhasil diperbarui.' });
        setEditItem(null);
        await loadCustomers();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(p: PelangganRow) {
    if (p.jumlah_pesanan > 0) return;
    if (!confirm('Hapus pelanggan ini secara permanen? Data yang dihapus tidak dapat dikembalikan.')) {
      return;
    }
    setFeedback(null);
    const supabase = createClient();
    const { error } = await supabase
      .from('pelanggan')
      .delete()
      .eq('id_pelanggan', p.id_pelanggan);
    if (error) {
      setFeedback({ type: 'error', text: 'Gagal menghapus pelanggan. Pastikan belum memiliki pesanan.' });
    } else {
      setFeedback({ type: 'success', text: 'Data pelanggan berhasil dihapus.' });
      await loadCustomers();
    }
  }

  return (
    <>
      <div className="admin-page-title">
        <div>
          <h1>Data Pelanggan</h1>
          <p>Daftar pelanggan yang tersimpan di database.</p>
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

      <div className="page-quick-action">
        <Link href="/admin/pelanggan/tambah" className="btn btn-sm">
          + Tambah Pelanggan
        </Link>
      </div>

      {editItem && (
        <section className="admin-card form-width" style={{ marginBottom: 22 }}>
          <div className="admin-card-head">
            <div>
              <h2>Edit Pelanggan</h2>
              <p>Ubah informasi pelanggan, lalu klik Simpan Perubahan.</p>
            </div>
          </div>

          <form onSubmit={handleSaveEdit}>
            <div className="two-col-form">
              <div className="form-field">
                <label htmlFor="edit-nama">Nama Pelanggan</label>
                <input
                  id="edit-nama"
                  required
                  maxLength={100}
                  value={editNama}
                  onChange={(e) => setEditNama(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="edit-wa">Nomor WhatsApp</label>
                <input
                  id="edit-wa"
                  required
                  maxLength={20}
                  inputMode="tel"
                  value={editWa}
                  onChange={(e) => setEditWa(e.target.value)}
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="edit-alamat">Alamat (opsional)</label>
              <textarea
                id="edit-alamat"
                rows={3}
                maxLength={1000}
                value={editAlamat}
                onChange={(e) => setEditAlamat(e.target.value)}
              />
            </div>
            <p className="inline-help">
              Jika nomor WhatsApp diubah, pelanggan harus menggunakan nomor
              terbaru saat mengecek status pesanan.
            </p>
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setEditItem(null)}
              >
                Batal
              </button>
              <button type="submit" className="btn" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="admin-card">
        <div className="filter-row">
          <div className="search-input">
            ⌕ &nbsp;
            <input
              type="search"
              placeholder="Cari nama atau WhatsApp"
              aria-label="Cari pelanggan"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="date-badge">{filtered.length} pelanggan</span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama Pelanggan</th>
                <th>WhatsApp</th>
                <th>Alamat</th>
                <th>Jumlah Pesanan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id_pelanggan}>
                  <td>
                    <strong>{p.nama}</strong>
                  </td>
                  <td>{p.no_whatsapp}</td>
                  <td>{p.alamat || '–'}</td>
                  <td>{p.jumlah_pesanan}</td>
                  <td>
                    <div
                      className="customer-action-row"
                      style={{
                        display: 'flex',
                        gap: 8,
                        alignItems: 'center',
                        flexWrap: 'wrap',
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm customer-action"
                        onClick={() => startEdit(p)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm customer-action customer-delete"
                        style={{ color: '#b42332', borderColor: '#efc2c9' }}
                        disabled={p.jumlah_pesanan > 0}
                        title={
                          p.jumlah_pesanan > 0
                            ? 'Tidak bisa dihapus karena sudah punya pesanan'
                            : 'Hapus pelanggan'
                        }
                        onClick={() => handleDelete(p)}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={5}>Belum ada data pelanggan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="inline-help" style={{ marginTop: 16 }}>
          Tombol Hapus hanya aktif untuk pelanggan yang belum memiliki pesanan,
          agar riwayat laundry tetap aman.
        </p>
      </section>
    </>
  );
}
