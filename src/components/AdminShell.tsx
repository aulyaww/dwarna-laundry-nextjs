'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const MENU = [
  { href: '/admin/dashboard', icon: 'fa-house', label: 'Dashboard' },
  { href: '/admin/pesanan', icon: 'fa-bag-shopping', label: 'Pesanan' },
  { href: '/admin/pelanggan', icon: 'fa-users', label: 'Pelanggan' },
  { href: '/admin/riwayat', icon: 'fa-clock-rotate-left', label: 'Riwayat' },
  { href: '/admin/notifikasi', icon: 'fa-bell', label: 'Pemberitahuan' },
  { href: '/admin/pengaturan-akun', icon: 'fa-user-gear', label: 'Akun Admin' },
];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  return (
    <div className={`admin-body${sidebarOpen ? ' sidebar-open' : ''}`}>
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`} id="admin-sidebar">
        <Link className="sidebar-brand" href="/" onClick={() => setSidebarOpen(false)}>
          <img src="/images/logo/logo-mitra.jpg" alt="" />
          <span>
            <b>dWarna</b>
            <small>Laundry</small>
          </span>
        </Link>
        <p className="sidebar-label">MENU UTAMA</p>
        <nav aria-label="Navigasi pengelola" className="sidebar-nav">
          {MENU.map((m) => {
            const active = pathname === m.href || pathname.startsWith(m.href + '/');
            return (
              <Link
                key={m.href}
                href={m.href}
                className={active ? 'active' : undefined}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="sidebar-ico">
                  <i className={`fa-solid ${m.icon}`} />
                </span>
                {m.label}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <span className="demo-pill">
            <i className="fa-solid fa-user-shield" />
            &nbsp; Admin
          </span>
          <Link href="/">
            <i className="fa-solid fa-arrow-left" />
            &nbsp; Halaman Pelanggan
          </Link>
          <button className="sidebar-logout" type="button" onClick={handleLogout}>
            <i className="fa-solid fa-right-from-bracket" />
            &nbsp; Keluar Akun
          </button>
        </div>
      </aside>
      <div
        className={`sidebar-shade${sidebarOpen ? ' open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <div className="admin-main">
        <div className="admin-topbar">
          <button
            className="sidebar-toggle"
            type="button"
            aria-label="Buka navigasi"
            onClick={() => setSidebarOpen((v) => !v)}
          >
            ☰
          </button>
          <span className="top-search" aria-label="Sistem pengelola">
            ◈ &nbsp; Sistem Pengelolaan Laundry
          </span>
          <span className="top-user">
            <i className="fa-solid fa-circle-user" />
            &nbsp; Admin
          </span>
        </div>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
