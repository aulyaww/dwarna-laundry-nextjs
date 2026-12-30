'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const NAV_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/layanan', label: 'Layanan' },
  { href: '/cara-order', label: 'Cara Order' },
  { href: '/cek-status', label: 'Cek Status' },
  { href: '/kontak', label: 'Kontak' },
];

export default function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container nav-row">
        <Link className="brand" href="/" onClick={() => setOpen(false)}>
          <img src="/images/logo/logo-mitra.jpg" alt="Logo dWarna" />
          <span>
            <b>dWarna</b>
            <small>Laundry</small>
          </span>
        </Link>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="public-navigation"
          onClick={() => setOpen((v) => !v)}
        >
          ☰
        </button>
        <nav
          id="public-navigation"
          className={`nav-links${open ? ' open' : ''}`}
          aria-label="Navigasi pelanggan"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? 'current' : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
