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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function PelangganPage() {
  const [customers, setCustomers] = useState<PelangganRow[]>([]);
  const [search, setSearch] = useState('');
  const [editItem, setEditItem] = useState<PelangganRow | null>(null);
  const [editNama, setEditNama] = useState('');
  const [editWa, setEditWa] = useState('');
  const [editAlamat, setEditAlamat] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);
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
        const mapped = (
          (data || []) as Array<{
            id_pelanggan: number;
            nama: string;
            no_whatsapp: string;
            alamat: string | null;
            pesanan: Array<{ count: number }>;
          }>
        ).map((p) => ({
          id_pelanggan: p.id_pelanggan,
          nama: p.nama,
          no_whatsapp: p.no_whatsapp,
          alamat: p.alamat,
          jumlah_pesanan: p.pesanan?.[0]?.count ?? 0,
        }));
        setCustomers(mapped);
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
    loadCustomers();
  }, []);

  const stats = useMemo(() => {
    const withOrders = customers.filter((c) => c.jumlah_pesanan > 0).length;
    return {
      total: customers.length,
      active: withOrders,
      fresh: customers.length - withOrders,
    };
  }, [customers]);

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
      setFeedback({
        type: 'error',
        text: 'Nama harus berisi 2 sampai 100 karakter.',
      });
      return;
    }
    if (!/^\+?[0-9]{9,16}$/.test(wa)) {
      setFeedback({
        type: 'error',
        text: 'Nomor WhatsApp harus 9–16 digit dan boleh diawali +.',
      });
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
        setFeedback({
          type: 'error',
          text: 'Perubahan belum tersimpan. Silakan coba lagi.',
        });
      } else {
        setFeedback({
          type: 'success',
          text: 'Data pelanggan berhasil diperbarui.',
        });
        setEditItem(null);
        await loadCustomers();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(p: PelangganRow) {
    if (p.jumlah_pesanan > 0) return;
    if (
      !confirm(
        'Hapus pelanggan ini secara permanen? Data yang dihapus tidak dapat dikembalikan.'
      )
    ) {
      return;
    }
    setFeedback(null);
    const supabase = createClient();
    const { error } = await supabase
      .from('pelanggan')
      .delete()
      .eq('id_pelanggan', p.id_pelanggan);
    if (error) {
      setFeedback({
        type: 'error',
        text: 'Gagal menghapus pelanggan. Pastikan belum memiliki pesanan.',
      });
    } else {
      setFeedback({
        type: 'success',
        text: 'Data pelanggan berhasil dihapus.',
      });
      await loadCustomers();
    }
  }

  return (
    <div className="adm-v2">
      <section className="adm-v2-head">
        <div>
          <span className="adm-v2-eyebrow">MANAJEMEN PELANGGAN</span>
          <h1>Data Pelanggan</h1>
          <p>Kelola informasi pelanggan yang tersimpan di database Supabase.</p>
        </div>
        <Link href="/admin/pelanggan/tambah" className="btn">
          <i className="fa-solid fa-user-plus" aria-hidden="true" />
          &nbsp; Tambah Pelanggan
        </Link>
      </section>

      {feedback && (
        <div
          role="status"
          className={`app-alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
        >
          {feedback.text}
        </div>
      )}

      {/* Mini Summary Strip */}
      <section className="adm-v2-stats-3">
        <div className="adm-v2-stat-box">
          <span className="adm-v2-stat-ico is-red">
            <i className="fa-solid fa-users" aria-hidden="true" />
          </span>
          <div>
            <small>Total Pelanggan</small>
            <strong>{loading ? '…' : stats.total}</strong>
          </div>
        </div>
        <div className="adm-v2-stat-box">
          <span className="adm-v2-stat-ico is-green">
            <i className="fa-solid fa-bag-shopping" aria-hidden="true" />
          </span>
          <div>
            <small>Pernah Memesan</small>
            <strong>{loading ? '…' : stats.active}</strong>
          </div>
        </div>
        <div className="adm-v2-stat-box">
          <span className="adm-v2-stat-ico is-blue">
            <i className="fa-solid fa-user-clock" aria-hidden="true" />
          </span>
          <div>
            <small>Belum Ada Pesanan</small>
            <strong>{loading ? '…' : stats.fresh}</strong>
          </div>
        </div>
      </section>

      {/* Edit Form Panel */}
      {editItem && (
        <section className="adm-v2-card adm-v2-card-pad adm-v2-edit-card">
          <div className="adm-v2-card-head">
            <div>
              <span className="adm-v2-eyebrow">EDIT DATA</span>
              <h2>Edit Pelanggan: {editItem.nama}</h2>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setEditItem(null)}
            >
              Tutup
            </button>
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
                <i className="fa-solid fa-floppy-disk" aria-hidden="true" />
                &nbsp; {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Table Card */}
      <section className="adm-v2-card">
        <div className="adm-v2-toolbar">
          <div className="adm-v2-search">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <input
              type="search"
              placeholder="Cari nama, WhatsApp, atau alamat..."
              aria-label="Cari pelanggan"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="adm-v2-count">{filtered.length} pelanggan</span>
        </div>

        <div className="table-wrap">
          <table className="data-table adm-v2-table">
            <thead>
              <tr>
                <th>Pelanggan</th>
                <th>WhatsApp</th>
                <th>Alamat</th>
                <th>Pesanan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id_pelanggan}>
                  <td>
                    <div className="adm-v2-person">
                      <span className="adm-v2-avatar" aria-hidden="true">
                        {getInitials(p.nama)}
                      </span>
                      <strong>{p.nama}</strong>
                    </div>
                  </td>
                  <td>{p.no_whatsapp}</td>
                  <td className="adm-v2-muted">{p.alamat || '–'}</td>
                  <td>
                    <span
                      className={`adm-v2-order-pill${p.jumlah_pesanan > 0 ? ' has-orders' : ''}`}
                    >
                      {p.jumlah_pesanan} pesanan
                    </span>
                  </td>
                  <td>
                    <div className="adm-v2-row-actions">
                      <button
                        type="button"
                        className="adm-v2-action-btn"
                        onClick={() => startEdit(p)}
                      >
                        <i className="fa-solid fa-pen" aria-hidden="true" /> Edit
                      </button>
                      <button
                        type="button"
                        className="adm-v2-action-btn is-danger"
                        disabled={p.jumlah_pesanan > 0}
                        title={
                          p.jumlah_pesanan > 0
                            ? 'Tidak bisa dihapus karena sudah punya pesanan'
                            : 'Hapus pelanggan'
                        }
                        onClick={() => handleDelete(p)}
                      >
                        <i className="fa-solid fa-trash" aria-hidden="true" />{' '}
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="adm-v2-empty-cell">
                    Belum ada data pelanggan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="adm-v2-foot-note">
          <i className="fa-solid fa-shield-halved" aria-hidden="true" />
          &nbsp; Tombol Hapus hanya aktif untuk pelanggan yang belum memiliki
          pesanan, agar riwayat laundry tetap aman.
        </p>
      </section>
    </div>
  );
}
