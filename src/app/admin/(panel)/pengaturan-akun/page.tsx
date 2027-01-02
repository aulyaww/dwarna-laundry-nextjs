'use client';

import Link from 'next/link';
import { useEffect, useState, FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function PengaturanAkunPage() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);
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
        setFeedback({
          type: 'error',
          text: 'Konfigurasi Supabase belum diatur.',
        });
      }
    }
    loadUser();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (newPassword.length < 12) {
      setFeedback({
        type: 'error',
        text: 'Password baru minimal 12 karakter.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({
        type: 'error',
        text: 'Konfirmasi password baru belum sama.',
      });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        setFeedback({
          type: 'error',
          text: error.message || 'Gagal memperbarui password.',
        });
      } else {
        setFeedback({
          type: 'success',
          text: 'Password akun Admin berhasil diperbarui.',
        });
        setNewPassword('');
        setConfirmPassword('');
      }
    } finally {
      setSaving(false);
    }
  }

  const lenOk = newPassword.length >= 12;
  const matchOk = newPassword.length > 0 && newPassword === confirmPassword;

  return (
    <div className="adm-v2">
      <section className="adm-v2-head">
        <div>
          <span className="adm-v2-eyebrow">KEAMANAN AKUN</span>
          <h1>Akun Admin</h1>
          <p>
            Kelola kredensial login Supabase Auth untuk pengelola dWarna
            Laundry.
          </p>
        </div>
        <Link href="/admin/dashboard" className="btn btn-secondary">
          ← Kembali ke Dashboard
        </Link>
      </section>

      <div className="adm-v2-split">
        <section className="adm-v2-card adm-v2-card-pad">
          <h2 className="adm-v2-section-title">Ganti Password</h2>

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
              <label htmlFor="password_baru">
                Password Baru (minimal 12 karakter)
              </label>
              <div className="adm-v2-pw-wrap">
                <input
                  id="password_baru"
                  type={showNew ? 'text' : 'password'}
                  required
                  minLength={12}
                  autoComplete="new-password"
                  placeholder="Masukkan password baru"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="adm-v2-pw-toggle"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? 'Sembunyikan' : 'Tampilkan'}
                >
                  <i
                    className={`fa-regular ${showNew ? 'fa-eye-slash' : 'fa-eye'}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="konfirmasi_password">Ulangi Password Baru</label>
              <div className="adm-v2-pw-wrap">
                <input
                  id="konfirmasi_password"
                  type={showConfirm ? 'text' : 'password'}
                  required
                  minLength={12}
                  autoComplete="new-password"
                  placeholder="Ulangi password baru"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="adm-v2-pw-toggle"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? 'Sembunyikan' : 'Tampilkan'}
                >
                  <i
                    className={`fa-regular ${showConfirm ? 'fa-eye-slash' : 'fa-eye'}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            <div className="adm-v2-pw-checks">
              <span className={lenOk ? 'is-ok' : undefined}>
                <i
                  className={`fa-solid ${lenOk ? 'fa-circle-check' : 'fa-circle'}`}
                  aria-hidden="true"
                />{' '}
                Minimal 12 karakter ({newPassword.length}/12)
              </span>
              <span className={matchOk ? 'is-ok' : undefined}>
                <i
                  className={`fa-solid ${matchOk ? 'fa-circle-check' : 'fa-circle'}`}
                  aria-hidden="true"
                />{' '}
                Konfirmasi password cocok
              </span>
            </div>

            <div className="form-actions">
              <Link href="/admin/dashboard" className="btn btn-secondary">
                Batal
              </Link>
              <button className="btn" type="submit" disabled={saving}>
                <i className="fa-solid fa-key" aria-hidden="true" />
                &nbsp; {saving ? 'Menyimpan...' : 'Simpan Password'}
              </button>
            </div>
          </form>
        </section>

        <aside className="adm-v2-card adm-v2-card-pad adm-v2-account-card">
          <span className="adm-v2-account-avatar" aria-hidden="true">
            <i className="fa-solid fa-user-shield" />
          </span>
          <h3>Akun Pengelola Aktif</h3>
          <p className="adm-v2-account-email">{email || '–'}</p>

          <div className="divider-line" />

          <p className="inline-help">
            Untuk menambah atau mengganti email admin, gunakan menu{' '}
            <strong>Authentication → Users</strong> di dashboard Supabase.
          </p>
        </aside>
      </div>
    </div>
  );
}
