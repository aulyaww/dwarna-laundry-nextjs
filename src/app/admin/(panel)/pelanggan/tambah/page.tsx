'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function TambahPelangganPage() {
  const router = useRouter();
  const [nama, setNama] = useState('');
  const [wa, setWa] = useState('');
  const [alamat, setAlamat] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const cleanName = nama.trim();
    const cleanWa = wa.trim();
    const cleanAddr = alamat.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setError('Nama pelanggan wajib diisi (2–100 karakter).');
      return;
    }
    if (!/^\+?[0-9]{9,16}$/.test(cleanWa)) {
      setError('Nomor WhatsApp harus 9–16 digit, boleh diawali +.');
      return;
    }
    if (cleanAddr.length > 1000) {
      setError('Alamat terlalu panjang.');
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error: insertErr } = await supabase.from('pelanggan').insert({
        nama: cleanName,
        no_whatsapp: cleanWa,
        alamat: cleanAddr || null,
      });

      if (insertErr) {
        setError('Gagal menyimpan pelanggan. Coba lagi.');
        setSubmitting(false);
        return;
      }

      router.push('/admin/pelanggan');
      router.refresh();
    } catch {
      setError('Konfigurasi Supabase belum diatur di .env.local.');
      setSubmitting(false);
    }
  }

  return (
    <div className="adm-v2">
      <section className="adm-v2-head">
        <div>
          <span className="adm-v2-eyebrow">INPUT PELANGGAN</span>
          <h1>Tambah Pelanggan</h1>
          <p>Masukkan data pelanggan yang akan digunakan untuk pesanan.</p>
        </div>
        <Link className="btn btn-secondary" href="/admin/pelanggan">
          ← Kembali ke Pelanggan
        </Link>
      </section>

      <section className="adm-v2-card adm-v2-card-pad adm-v2-form-narrow">
        <h2 className="adm-v2-section-title">Informasi Pelanggan</h2>
        {error && (
          <div role="alert" className="app-alert alert-error">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="two-col-form">
            <div className="form-field">
              <label htmlFor="nama">Nama Lengkap</label>
              <input
                id="nama"
                name="nama"
                required
                maxLength={100}
                placeholder="Nama pelanggan"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="no_whatsapp">Nomor WhatsApp</label>
              <input
                id="no_whatsapp"
                name="no_whatsapp"
                required
                inputMode="tel"
                maxLength={20}
                placeholder="08xxxxxxxxxx"
                value={wa}
                onChange={(e) => setWa(e.target.value)}
              />
            </div>
          </div>
          <div className="form-field">
            <label htmlFor="alamat">Alamat (opsional)</label>
            <textarea
              id="alamat"
              name="alamat"
              rows={3}
              maxLength={1000}
              placeholder="Alamat pelanggan"
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
            />
          </div>
          <p className="inline-help">
            Nomor WhatsApp ini akan digunakan pelanggan untuk verifikasi saat
            mengecek status pesanan.
          </p>
          <div className="form-actions">
            <Link className="btn btn-secondary" href="/admin/pelanggan">
              Batal
            </Link>
            <button className="btn" type="submit" disabled={submitting}>
              <i className="fa-solid fa-floppy-disk" aria-hidden="true" />
              &nbsp; {submitting ? 'Menyimpan...' : 'Simpan Pelanggan'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
