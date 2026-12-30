'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const supabase = createClient();
      const rawIdentifier = email.trim();
      const loginEmail = rawIdentifier.includes('@')
        ? rawIdentifier
        : `${rawIdentifier}@dwarnalaundry.com`;
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password,
      });
      if (authError) {
        setError('Username/email atau password tidak sesuai.');
        setLoading(false);
        return;
      }
      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      setError(
        'Konfigurasi Supabase belum diatur. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.'
      );
      setLoading(false);
    }
  }

  return (
    <div className="login-body">
      <main className="login-main">
        <div className="login-wrap login-figma-v8">
          <section className="login-showcase" aria-label="Tentang dWarna Laundry">
            <Link className="login-logo" href="/">
              <img src="/images/logo/logo-mitra.jpg" alt="Logo dWarna Laundry" />
              <span>
                <b>dWarna</b>
                <small>Laundry</small>
              </span>
            </Link>
            <div className="login-copy">
              <h1>
                Bersama,
                <br />
                <em>Melayani Lebih Baik</em>
              </h1>
              <p>
                Kelola setiap pesanan dengan rapi, cepat, dan penuh tanggung
                jawab. Jadikan setiap layanan laundry pengalaman terbaik untuk
                pelanggan.
              </p>
              <div
                className="login-benefits"
                aria-label="Keunggulan sistem pengelolaan"
              >
                <div className="login-benefit">
                  <span className="login-benefit-icon" aria-hidden="true">
                    ♧
                  </span>
                  <span>
                    <strong>Kerja Lebih Terarah</strong>
                    <small>
                      Kelola pesanan dengan sistem yang rapi dan mudah.
                    </small>
                  </span>
                </div>
                <div className="login-benefit">
                  <span className="login-benefit-icon" aria-hidden="true">
                    ϟ
                  </span>
                  <span>
                    <strong>Proses Lebih Cepat</strong>
                    <small>Dukung layanan yang efisien dan tepat waktu.</small>
                  </span>
                </div>
                <div className="login-benefit">
                  <span className="login-benefit-icon" aria-hidden="true">
                    ◇
                  </span>
                  <span>
                    <strong>Pelayanan Lebih Baik</strong>
                    <small>
                      Bersama menjaga kepuasan dan kepercayaan pelanggan.
                    </small>
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section
            className="login-right"
            aria-label="Login Admin dWarna Laundry"
          >
            <div className="login-box">
              <div className="login-box-head">
                <img
                  src="/images/logo/logo-mitra.jpg"
                  alt="Logo dWarna Laundry"
                />
                <span>
                  <b>dWarna</b>
                  <small>Laundry</small>
                </span>
              </div>
              <h2>Login</h2>
              <p>Masuk untuk mengelola pesanan laundry</p>
              {error && (
                <div role="alert" className="app-alert alert-error">
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit} autoComplete="on">
                <div className="form-field login-form-field">
                  <label className="sr-only" htmlFor="email">
                    Username atau Email Admin
                  </label>
                  <div className="login-field-wrap">
                    <span className="login-field-icon" aria-hidden="true">
                      ✉
                    </span>
                    <input
                      id="email"
                      name="email"
                      type="text"
                      required
                      autoComplete="username"
                      placeholder="Username atau Email Admin"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-field login-form-field">
                  <label className="sr-only" htmlFor="password">
                    Password
                  </label>
                  <div className="login-field-wrap password-row">
                    <span className="login-field-icon" aria-hidden="true">
                      ♙
                    </span>
                    <input
                      id="password"
                      name="password"
                      type={showPw ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      aria-label="Lihat atau sembunyikan password"
                      onClick={() => setShowPw((v) => !v)}
                    >
                      {showPw ? 'Tutup' : 'Lihat'}
                    </button>
                  </div>
                </div>
                <button
                  className="btn login-submit"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Memproses...' : 'Masuk'}
                </button>
              </form>
              <p className="login-access-note">
                ♧ &nbsp; Khusus untuk karyawan dan pemilik
              </p>
              <Link className="back-home" href="/">
                ← Kembali ke halaman pelanggan
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
