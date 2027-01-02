'use client';

import Link from 'next/link';
import { useEffect, useState, FormEvent } from 'react';

const ALAMAT_LENGKAP =
  'dWarna Laundry, Jl. Tociung, Kel. Surutanga, Kec. Wara Timur, Palopo, Sulawesi Selatan';

export default function KontakClient() {
  const [copied, setCopied] = useState(false);
  const [nama, setNama] = useState('');
  const [topik, setTopik] = useState('Tanya Layanan & Harga');
  const [pesan, setPesan] = useState('');

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>(
      '.contact-v2 [data-reveal]'
    );
    if (items.length === 0) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -20px 0px' }
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  async function handleCopyAddress() {
    try {
      await navigator.clipboard.writeText(ALAMAT_LENGKAP);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  function handleSendWhatsApp(e: FormEvent) {
    e.preventDefault();
    const text =
      `Halo dWarna Laundry! Saya ${nama.trim() || 'pelanggan'}.\n` +
      `Topik: ${topik}\n` +
      (pesan.trim() ? `Pesan: ${pesan.trim()}\n` : '') +
      `Mohon bantuannya, terima kasih!`;
    const url = `https://wa.me/6285246299949?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="contact-v2">
      {/* HERO */}
      <section className="contact-v2-hero">
        <div
          className="contact-v2-hero-bg"
          role="img"
          aria-label="Banner kontak dWarna Laundry"
        />
        <div className="contact-v2-hero-overlay" />
        <div className="contact-v2-hero-ring r1" aria-hidden="true" />
        <div className="contact-v2-hero-ring r2" aria-hidden="true" />

        <div className="container contact-v2-hero-inner">
          <span className="contact-v2-kicker anim-fade-up">
            <span className="contact-v2-live-dot" aria-hidden="true" />
            INFORMASI KONTAK
          </span>
          <h1 className="anim-fade-up delay-1">Hubungi Kami</h1>
          <p className="anim-fade-up delay-2">
            Jika ada pertanyaan, saran, atau ingin menggunakan layanan kami,
            silakan hubungi dWarna Laundry melalui kontak resmi berikut.
          </p>
          <div className="contact-v2-hero-actions anim-fade-up delay-3">
            <a
              href="https://wa.me/6285246299949"
              target="_blank"
              rel="noopener noreferrer"
              className="btn contact-v2-btn-primary"
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true" />
              &nbsp; Chat WhatsApp Sekarang
            </a>
            <a
              href="https://www.instagram.com/dwarna.laundry/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn contact-v2-btn-glass"
            >
              <i className="fa-brands fa-instagram" aria-hidden="true" />
              &nbsp; @dwarna.laundry
            </a>
          </div>
        </div>
      </section>

      {/* FLOATING CONTACT CARDS */}
      <section className="container contact-v2-cards-wrap">
        <div className="contact-v2-cards">
          <a
            href="https://wa.me/6285246299949"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-v2-card anim-fade-up delay-1"
          >
            <span className="contact-v2-card-ico is-wa" aria-hidden="true">
              <i className="fa-brands fa-whatsapp" />
            </span>
            <b>WhatsApp</b>
            <p>Chat WhatsApp Sekarang ↗</p>
            <small>Respon cepat di jam buka</small>
          </a>

          <div className="contact-v2-card anim-fade-up delay-2">
            <span className="contact-v2-card-ico" aria-hidden="true">
              <i className="fa-solid fa-location-dot" />
            </span>
            <b>Alamat</b>
            <p>Palopo, Sulawesi Selatan</p>
            <small>Jl. Tociung, Kel. Surutanga, Kec Wara Timur</small>
          </div>

          <a
            href="https://www.instagram.com/dwarna.laundry/"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-v2-card anim-fade-up delay-3"
          >
            <span className="contact-v2-card-ico is-ig" aria-hidden="true">
              <i className="fa-brands fa-instagram" />
            </span>
            <b>Instagram</b>
            <p>@dwarna.laundry ↗</p>
            <small>Info promo &amp; update terbaru</small>
          </a>

          <div className="contact-v2-card anim-fade-up delay-4">
            <span className="contact-v2-card-ico is-clock" aria-hidden="true">
              <i className="fa-solid fa-clock" />
            </span>
            <b>Jam Operasional</b>
            <p>Setiap Hari</p>
            <small>07.00 – 22.00 WITA</small>
          </div>
        </div>
      </section>

      {/* MAP + QUICK WHATSAPP FORM */}
      <section className="container contact-v2-main">
        <div className="contact-v2-grid">
          {/* Map & Outlet Card */}
          <article className="contact-v2-map-card" data-reveal>
            <div className="contact-v2-map-media">
              <img
                src="/images/mitra/peta-mitra.png"
                alt="Peta lokasi outlet dWarna Laundry Palopo"
              />
              <span className="contact-v2-map-pin">
                <i className="fa-solid fa-location-dot" aria-hidden="true" />
                &nbsp; Outlet dWarna Laundry
              </span>
            </div>
            <div className="contact-v2-map-body">
              <div>
                <h3>Lokasi Outlet</h3>
                <p>
                  Jl. Tociung, Kel. Surutanga, Kec. Wara Timur, Palopo, Sulawesi
                  Selatan
                </p>
              </div>
              <div className="contact-v2-map-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleCopyAddress}
                >
                  <i
                    className={`fa-solid ${copied ? 'fa-check' : 'fa-copy'}`}
                    aria-hidden="true"
                  />
                  &nbsp; {copied ? 'Alamat Disalin!' : 'Salin Alamat'}
                </button>
              </div>
            </div>
          </article>

          {/* Quick WhatsApp Helper */}
          <article
            className="contact-v2-form-card"
            data-reveal
            style={{ transitionDelay: '90ms' }}
          >
            <span className="eyebrow">PESAN CEPAT</span>
            <h2>Kirim Pertanyaan via WhatsApp</h2>
            <p>
              Isi pesan singkat di bawah, lalu lanjutkan pengiriman langsung ke
              WhatsApp resmi dWarna Laundry.
            </p>

            <form onSubmit={handleSendWhatsApp} className="contact-v2-form">
              <div className="form-field">
                <label htmlFor="k-nama">Nama Anda</label>
                <input
                  id="k-nama"
                  type="text"
                  placeholder="Contoh: Aulia"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="k-topik">Topik</label>
                <select
                  id="k-topik"
                  value={topik}
                  onChange={(e) => setTopik(e.target.value)}
                >
                  <option>Tanya Layanan &amp; Harga</option>
                  <option>Ketersediaan Antar Jemput</option>
                  <option>Konfirmasi Pesanan</option>
                  <option>Saran / Masukan</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="k-pesan">Pesan (opsional)</label>
                <textarea
                  id="k-pesan"
                  rows={4}
                  placeholder="Tulis pertanyaan Anda di sini..."
                  value={pesan}
                  onChange={(e) => setPesan(e.target.value)}
                />
              </div>

              <button type="submit" className="btn contact-v2-submit">
                <i className="fa-brands fa-whatsapp" aria-hidden="true" />
                &nbsp; Lanjut ke WhatsApp
              </button>
            </form>
          </article>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="container contact-v2-cta-wrap" data-reveal>
        <div className="contact-v2-cta">
          <div>
            <h2>Ingin lihat layanan atau pantau cucian Anda?</h2>
            <p>
              Jelajahi pilihan paket laundry kami atau cek status pesanan Anda
              tanpa perlu login.
            </p>
          </div>
          <div className="contact-v2-cta-actions">
            <Link href="/cek-status" className="btn contact-v2-btn-primary">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
              &nbsp; Cek Status
            </Link>
            <Link href="/layanan" className="btn contact-v2-btn-glass">
              Lihat Layanan →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
