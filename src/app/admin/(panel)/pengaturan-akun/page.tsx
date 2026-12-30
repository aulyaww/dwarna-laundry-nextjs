'use client';

import Link from 'next/link';
import { useEffect, useState, FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function PengaturanAkunPage() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadUser() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user?.email) setEmail(user.email);
      } catch {
        setFeedback({ type: 'error', text: 'Konfigurasi Supabase belum diatur.' });
      }
    }
    loadUser();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (newPassword.length < 12) {
      setFeedback({ type: 'error', text: 'Password baru minimal 12 karakter.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ type: 'error', text: 'Konfirmasi password baru belum sama.' });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setFeedback({ type: 'error', text: error.message || 'Gagal memperbarui password.' });
      } else {
        setFeedback({ type: 'success', text: 'Password akun Admin berhasil diperbarui.' });
        setNewPassword('');
        setConfirmPassword('');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="admin-page-title">
        <div>
          <h1>Akun Admin</h1>
          <p>Kelola kredensial login Supabase Auth untuk pengelola dWarna Laundry.</p>
        </div>
      </div>

      <section className="admin-card form-width">
        <div className="admin-card-head">
          <div>
            <h2>Ganti Password</h2>
            <p>Email akun aktif: <strong>{email || '–'}</strong></p>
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

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-field">
            <label htmlFor="password_baru">Password Baru (minimal 12 karakter)</label>
            <input
              id="password_baru"
              type="password"
              required
              minLength={12}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="konfirmasi_password">Ulangi Password Baru</label>
            <input
              id="konfirmasi_password"
              type="password"
              required
              minLength={12}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <p className="inline-help">
            Untuk menambah atau mengganti email admin, gunakan menu Authentication → Users di dashboard Supabase.
          </p>
          <div className="form-actions">
            <Link href="/admin/dashboard" className="btn btn-secondary">
              Batal
            </Link>
            <button className="btn" type="submit" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Password'}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
