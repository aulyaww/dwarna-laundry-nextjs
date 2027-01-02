'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const NAV_LINKS = [
  { href: '/', label: 'Beranda', icon: 'fa-house' },
  { href: '/layanan', label: 'Layanan', icon: 'fa-shirt' },
  { href: '/cara-order', label: 'Cara Order', icon: 'fa-list-check' },
  { href: '/cek-status', label: 'Cek Status', icon: 'fa-magnifying-glass' },
  { href: '/kontak', label: 'Kontak', icon: 'fa-location-dot' },
];

export default function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      <header className={`hdr-v2${scrolled ? ' is-scrolled' : ''}`}>
        <div className="container hdr-v2-row">
          {/* Upgraded Logo Lockup */}
          <Link
            className="hdr-v2-brand"
            href="/"
            onClick={() => setOpen(false)}
            aria-label="Beranda dWarna Laundry"
          >
            <span className="hdr-v2-logo-frame">
              <img src="/images/logo/logo-mitra.jpg" alt="Logo dWarna Laundry" />
            </span>
            <span className="hdr-v2-wordmark">
              <span className="hdr-v2-name">dWarna</span>
              <span className="hdr-v2-sub">
                Laundry <span className="hdr-v2-sub-dot" aria-hidden="true" />{' '}
                Palopo
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hdr-v2-nav" aria-label="Navigasi pelanggan">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`hdr-v2-link${active ? ' is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action + Mobile Toggle */}
          <div className="hdr-v2-actions">
            <a
              href="https://wa.me/6285246299949"
              target="_blank"
              rel="noopener noreferrer"
              className="hdr-v2-wa-btn"
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true" />
              <span>Chat WA</span>
            </a>

            <button
              type="button"
              className={`hdr-v2-toggle${open ? ' is-open' : ''}`}
              aria-expanded={open}
              aria-controls="hdr-v2-mobile-menu"
              aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              onClick={() => setOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <div
          id="hdr-v2-mobile-menu"
          className={`hdr-v2-mobile${open ? ' is-open' : ''}`}
          aria-hidden={!open}
        >
          <div className="container hdr-v2-mobile-inner">
            <nav aria-label="Navigasi mobile">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`hdr-v2-mobile-link${active ? ' is-active' : ''}`}
                    onClick={() => setOpen(false)}
                  >
                    <span className="hdr-v2-mobile-ico" aria-hidden="true">
                      <i className={`fa-solid ${item.icon}`} />
                    </span>
                    <span>{item.label}</span>
                    {active && (
                      <span className="hdr-v2-active-dot" aria-hidden="true" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <a
              href="https://wa.me/6285246299949"
              target="_blank"
              rel="noopener noreferrer"
              className="hdr-v2-mobile-wa"
              onClick={() => setOpen(false)}
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true" />
              <span>Hubungi via WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      {/* Backdrop for mobile menu */}
      <div
        className={`hdr-v2-backdrop${open ? ' is-open' : ''}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
    </>
  );
}
