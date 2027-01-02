'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const MENU = [
  { href: '/admin/dashboard', icon: 'fa-house', label: 'Dashboard' },
  { href: '/admin/pesanan', icon: 'fa-bag-shopping', label: 'Pesanan' },
  { href: '/admin/pelanggan', icon: 'fa-users', label: 'Pelanggan' },
  { href: '/admin/riwayat', icon: 'fa-clock-rotate-left', label: 'Riwayat' },
  { href: '/admin/notifikasi', icon: 'fa-bell', label: 'Pemberitahuan' },
  { href: '/admin/pengaturan-akun', icon: 'fa-user-gear', label: 'Akun Admin' },
];

const PAGE_LABELS: Array<{ match: string; label: string; icon: string }> = [
  { match: '/admin/dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
  { match: '/admin/pesanan/tambah', label: 'Tambah Pesanan', icon: 'fa-plus' },
  { match: '/admin/pesanan', label: 'Data Pesanan', icon: 'fa-bag-shopping' },
  { match: '/admin/pelanggan/tambah', label: 'Tambah Pelanggan', icon: 'fa-user-plus' },
  { match: '/admin/pelanggan', label: 'Data Pelanggan', icon: 'fa-users' },
  { match: '/admin/riwayat', label: 'Riwayat Status', icon: 'fa-clock-rotate-left' },
  { match: '/admin/notifikasi', label: 'Pemberitahuan', icon: 'fa-bell' },
  { match: '/admin/pengaturan-akun', label: 'Akun Admin', icon: 'fa-user-gear' },
];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setSidebarOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sidebarOpen]);

  async function handleLogout() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Abaikan jika env belum dikonfigurasi
    }
    router.push('/admin/login');
    router.refresh();
  }

  const currentMeta =
    PAGE_LABELS.find((p) => pathname.startsWith(p.match)) ?? PAGE_LABELS[0];

  return (
    <div className={`admin-body adm-shell${sidebarOpen ? ' sidebar-open' : ''}`}>
      <aside
        className={`sidebar adm-sidebar${sidebarOpen ? ' open' : ''}`}
        id="admin-sidebar"
      >
        {/* Upgraded Brand / Logo Lockup */}
        <Link
          className="adm-brand"
          href="/"
          onClick={() => setSidebarOpen(false)}
          aria-label="Halaman utama dWarna Laundry"
        >
          <span className="adm-brand-frame">
            <img src="/images/logo/logo-mitra.jpg" alt="Logo dWarna Laundry" />
          </span>
          <span className="adm-brand-text">
            <b>dWarna</b>
            <small>
              Admin <i className="adm-brand-dot" aria-hidden="true" /> Panel
            </small>
          </span>
        </Link>

        <p className="adm-nav-label">MENU UTAMA</p>
        <nav aria-label="Navigasi pengelola" className="adm-nav">
          {MENU.map((m) => {
            const active =
              pathname === m.href || pathname.startsWith(m.href + '/');
            return (
              <Link
                key={m.href}
                href={m.href}
                className={`adm-nav-link${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="adm-nav-ico" aria-hidden="true">
                  <i className={`fa-solid ${m.icon}`} />
                </span>
                <span className="adm-nav-text">{m.label}</span>
                {active && <span className="adm-nav-pip" aria-hidden="true" />}
              </Link>
            );
          })}
        </nav>

        <div className="adm-sidebar-foot">
          <div className="adm-role-card">
            <span className="adm-role-ico" aria-hidden="true">
              <i className="fa-solid fa-user-shield" />
            </span>
            <div>
              <strong>Admin dWarna</strong>
              <small>Akses Pengelola</small>
            </div>
          </div>

          <Link className="adm-foot-link" href="/">
            <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
            <span>Halaman Pelanggan</span>
          </Link>

          <button className="adm-logout-btn" type="button" onClick={handleLogout}>
            <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      <div
        className={`adm-shade${sidebarOpen ? ' is-open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <div className="admin-main adm-main">
        <header className="adm-topbar">
          <div className="adm-topbar-left">
            <button
              className="adm-menu-btn"
              type="button"
              aria-label="Buka navigasi"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((v) => !v)}
            >
              <i
                className={`fa-solid ${sidebarOpen ? 'fa-xmark' : 'fa-bars'}`}
                aria-hidden="true"
              />
            </button>

            <div className="adm-crumb">
              <span className="adm-crumb-ico" aria-hidden="true">
                <i className={`fa-solid ${currentMeta.icon}`} />
              </span>
              <div>
                <small>Sistem Pengelolaan</small>
                <strong>{currentMeta.label}</strong>
              </div>
            </div>
          </div>

          <div className="adm-topbar-right">
            <Link href="/admin/pesanan/tambah" className="adm-quick-add">
              <i className="fa-solid fa-plus" aria-hidden="true" />
              <span>Pesanan Baru</span>
            </Link>

            <Link
              href="/admin/pengaturan-akun"
              className="adm-user-pill"
              title="Pengaturan Akun Admin"
            >
              <span className="adm-user-avatar" aria-hidden="true">
                AD
              </span>
              <span className="adm-user-label">Admin</span>
            </Link>
          </div>
        </header>

        <div className="admin-content adm-content">{children}</div>
      </div>
    </div>
  );
}
