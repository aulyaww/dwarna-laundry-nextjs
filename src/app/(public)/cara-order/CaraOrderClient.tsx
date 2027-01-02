'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const STEPS = [
  {
    num: '01',
    icon: 'fa-brands fa-whatsapp',
    title: 'Hubungi Kami',
    shortDesc: 'Pesan melalui WhatsApp atau datang langsung ke toko.',
    detailTitle: 'Mulai Pesanan dengan Mudah',
    detailDesc:
      'Sampaikan jenis pakaian atau item yang ingin dicuci kepada tim dWarna Laundry. Anda bisa berkonsultasi terlebih dahulu lewat WhatsApp atau langsung mampir ke outlet kami.',
    tips: [
      'Buka setiap hari pukul 07.00 – 22.00 WITA',
      'Tanyakan estimasi pengerjaan sebelum menyerahkan pakaian',
      'Infokan jika ada pakaian khusus (batik, putih, atau noda membandel)',
    ],
    ctaLabel: 'Chat WhatsApp Sekarang',
    ctaHref: 'https://wa.me/6285246299949',
    ctaExternal: true,
    ctaIcon: 'fa-brands fa-whatsapp',
  },
  {
    num: '02',
    icon: 'fa-solid fa-list-check',
    title: 'Pilih Layanan',
    shortDesc: 'Pilih layanan yang sesuai dengan kebutuhan Anda.',
    detailTitle: 'Sesuaikan Paket dengan Kebutuhan',
    detailDesc:
      'Kami menyediakan berbagai pilihan layanan mulai dari Reguler untuk harian, Express untuk kebutuhan mendesak, Setrika Saja, hingga item besar seperti Bed Cover dan Karpet.',
    tips: [
      'Reguler (± 1 hari) & Cuci Komplit untuk cucian sehari-hari',
      'Express (2 – 8 jam) untuk kebutuhan mendesak',
      'Bed Cover, Selimut, Sepatu & Karpet ditangani khusus',
    ],
    ctaLabel: 'Lihat Daftar Layanan',
    ctaHref: '/layanan',
    ctaExternal: false,
    ctaIcon: 'fa-solid fa-shirt',
  },
  {
    num: '03',
    icon: 'fa-solid fa-motorcycle',
    title: 'Antar / Ambil',
    shortDesc: 'Serahkan pakaian ke toko atau gunakan layanan antar jika tersedia.',
    detailTitle: 'Penyerahan Pakaian & Kode Pesanan',
    detailDesc:
      'Setelah pakaian ditimbang dan didata oleh petugas, Anda akan menerima nota digital/pesan berisi Kode Pesanan unik (contoh: DW0001) untuk memantau status laundry.',
    tips: [
      'Outlet: Jl. Tociung, Kel. Surutanga, Kec. Wara Timur, Palopo',
      'Ketersediaan antar jemput dapat dikonfirmasi lewat WhatsApp',
      'Simpan kode pesanan dan pastikan nomor WhatsApp aktif',
    ],
    ctaLabel: 'Lihat Lokasi & Kontak',
    ctaHref: '/kontak',
    ctaExternal: false,
    ctaIcon: 'fa-solid fa-location-dot',
  },
  {
    num: '04',
    icon: 'fa-solid fa-magnifying-glass',
    title: 'Pantau Status',
    shortDesc: 'Cek status melalui website sebelum mengambil pesanan.',
    detailTitle: 'Tracking Real-Time Tanpa Login',
    detailDesc:
      'Tidak perlu menebak apakah cucian sudah selesai. Masukkan Kode Pesanan dan nomor WhatsApp terdaftar di halaman Cek Status untuk melihat tahapan Diterima → Diproses → Dikemas → Selesai.',
    tips: [
      'Tidak perlu membuat akun atau login untuk melacak',
      'Data aman — hanya muncul jika kode & nomor WA cocok',
      'Pesan pemberitahuan selesai dikirim oleh tim melalui WhatsApp',
    ],
    ctaLabel: 'Buka Cek Status',
    ctaHref: '/cek-status',
    ctaExternal: false,
    ctaIcon: 'fa-solid fa-magnifying-glass',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Berapa lama proses laundry?',
    a: 'Estimasi pengerjaan menyesuaikan jenis layanan — umumnya 1 hari untuk Reguler, 2–8 jam untuk Express, dan 2–5 hari untuk item khusus seperti bed cover atau karpet. Waktu pasti akan dikonfirmasi oleh pihak laundry.',
  },
  {
    q: 'Apakah ada layanan antar jemput?',
    a: 'Ketersediaan layanan antar jemput di area Palopo dapat ditanyakan langsung kepada pengelola melalui WhatsApp sesuai jadwal operasional.',
  },
  {
    q: 'Apakah perlu akun untuk melihat status pesanan?',
    a: 'Tidak perlu. Cukup gunakan Kode Pesanan dan nomor WhatsApp yang terdaftar pada halaman Cek Status untuk memantau progres secara langsung.',
  },
  {
    q: 'Bagaimana cara mengecek status laundry?',
    a: 'Buka menu Cek Status, ketik kode pesanan (misalnya DW0001) serta nomor WhatsApp yang Anda berikan saat penyerahan pakaian, lalu klik Cek Status.',
  },
  {
    q: 'Apakah bisa memisahkan pakaian putih atau bahan sensitif?',
    a: 'Tentu. Beri tahu tim kami saat menyerahkan pakaian agar dapat diberi catatan khusus dan ditangani lebih hati-hati.',
  },
];

export default function CaraOrderClient() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('.order-v2 [data-reveal]');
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
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const current = STEPS[activeIdx];
  const progressPct = (activeIdx / (STEPS.length - 1)) * 100;

  return (
    <div className="order-v2">
      {/* HERO */}
      <section className="order-v2-hero">
        <div
          className="order-v2-hero-bg"
          role="img"
          aria-label="Banner cara pemesanan dWarna Laundry"
        />
        <div className="order-v2-hero-overlay" />
        <div className="order-v2-hero-ring r1" aria-hidden="true" />
        <div className="order-v2-hero-ring r2" aria-hidden="true" />

        <div className="container order-v2-hero-inner">
          <span className="order-v2-kicker anim-fade-up">
            <span className="order-v2-live-dot" aria-hidden="true" />
            CARA PEMESANAN
          </span>
          <h1 className="anim-fade-up delay-1">Cara Order Laundry</h1>
          <p className="anim-fade-up delay-2">
            Mudah, cepat, dan praktis — ikuti 4 langkah sederhana untuk pakaian
            bersih, rapi, dan wangi siap pakai.
          </p>
          <div className="order-v2-hero-actions anim-fade-up delay-3">
            <a href="#langkah-order" className="btn order-v2-btn-primary">
              Lihat Langkah Order &nbsp;
              <i className="fa-solid fa-arrow-down" aria-hidden="true" />
            </a>
            <a
              href="https://wa.me/6285246299949"
              target="_blank"
              rel="noopener noreferrer"
              className="btn order-v2-btn-glass"
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true" />
              &nbsp; Pesan via WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* INTERACTIVE 4-STEP JOURNEY */}
      <section className="container order-v2-steps-wrap" id="langkah-order">
        <div className="order-v2-steps-shell">
          <div className="order-v2-track" aria-hidden="true">
            <div
              className="order-v2-track-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div
            className="order-v2-steps-grid"
            role="tablist"
            aria-label="Empat langkah pemesanan"
          >
            {STEPS.map((step, idx) => {
              const isActive = idx === activeIdx;
              const isDone = idx < activeIdx;
              return (
                <button
                  key={step.num}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`order-v2-step-card${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}
                  onClick={() => setActiveIdx(idx)}
                >
                  <div className="order-v2-step-head">
                    <span className="order-v2-step-ico">
                      <i className={step.icon} aria-hidden="true" />
                    </span>
                    <span className="order-v2-step-num">{step.num}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.shortDesc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Step Detail Panel */}
        <article
          className="order-v2-detail"
          key={current.num}
          role="tabpanel"
          aria-live="polite"
        >
          <div className="order-v2-detail-main">
            <span className="order-v2-detail-badge">
              Langkah {current.num} dari 04
            </span>
            <h2>{current.detailTitle}</h2>
            <p>{current.detailDesc}</p>

            <div className="order-v2-detail-actions">
              {current.ctaExternal ? (
                <a
                  href={current.ctaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                >
                  <i className={current.ctaIcon} aria-hidden="true" />
                  &nbsp; {current.ctaLabel}
                </a>
              ) : (
                <Link href={current.ctaHref} className="btn">
                  <i className={current.ctaIcon} aria-hidden="true" />
                  &nbsp; {current.ctaLabel}
                </Link>
              )}

              <div className="order-v2-nav-btns">
                <button
                  type="button"
                  className="order-v2-arrow-btn"
                  disabled={activeIdx === 0}
                  onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                  aria-label="Langkah sebelumnya"
                >
                  ← Sebelumnya
                </button>
                <button
                  type="button"
                  className="order-v2-arrow-btn"
                  disabled={activeIdx === STEPS.length - 1}
                  onClick={() =>
                    setActiveIdx((i) => Math.min(STEPS.length - 1, i + 1))
                  }
                  aria-label="Langkah berikutnya"
                >
                  Berikutnya →
                </button>
              </div>
            </div>
          </div>

          <div className="order-v2-detail-tips">
            <h4>
              <i className="fa-solid fa-lightbulb" aria-hidden="true" />
              &nbsp; Tips Praktis
            </h4>
            <ul>
              {current.tips.map((tip) => (
                <li key={tip}>
                  <span className="order-v2-check" aria-hidden="true">
                    <i className="fa-solid fa-check" />
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </section>

      {/* TWO ORDER MODES */}
      <section className="order-v2-modes-band">
        <div className="container">
          <div className="order-v2-heading" data-reveal>
            <span className="eyebrow">PILIHAN PEMESANAN</span>
            <h2>Dua Cara Mudah Memulai</h2>
            <p>Pilih cara yang paling nyaman untuk aktivitas harian Anda.</p>
          </div>

          <div className="order-v2-modes-grid">
            <article className="order-v2-mode-card" data-reveal>
              <span className="order-v2-mode-ico">
                <i className="fa-solid fa-store" aria-hidden="true" />
              </span>
              <h3>Datang Langsung ke Outlet</h3>
              <p>
                Bawa pakaian Anda langsung ke outlet dWarna Laundry Palopo untuk
                penimbangan dan pemilihan layanan di tempat.
              </p>
              <ul className="order-v2-mode-list">
                <li>
                  <i className="fa-solid fa-check" aria-hidden="true" /> Jl.
                  Tociung, Kel. Surutanga, Kec. Wara Timur
                </li>
                <li>
                  <i className="fa-solid fa-check" aria-hidden="true" /> Buka
                  setiap hari 07.00 – 22.00 WITA
                </li>
              </ul>
              <Link href="/kontak" className="order-v2-mode-link">
                Lihat Peta &amp; Alamat →
              </Link>
            </article>

            <article
              className="order-v2-mode-card is-highlight"
              data-reveal
              style={{ transitionDelay: '90ms' }}
            >
              <span className="order-v2-mode-tag">Paling Praktis</span>
              <span className="order-v2-mode-ico is-wa">
                <i className="fa-brands fa-whatsapp" aria-hidden="true" />
              </span>
              <h3>Konsultasi via WhatsApp</h3>
              <p>
                Tanyakan estimasi harga, durasi pengerjaan, atau ketersediaan
                antar jemput dengan cepat langsung dari HP Anda.
              </p>
              <ul className="order-v2-mode-list">
                <li>
                  <i className="fa-solid fa-check" aria-hidden="true" /> Respon
                  ramah di jam operasional
                </li>
                <li>
                  <i className="fa-solid fa-check" aria-hidden="true" />{' '}
                  Dapatkan nota &amp; kode pesanan langsung
                </li>
              </ul>
              <a
                href="https://wa.me/6285246299949"
                target="_blank"
                rel="noopener noreferrer"
                className="order-v2-mode-link"
              >
                Chat WhatsApp Sekarang ↗
              </a>
            </article>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container order-v2-faq-section">
        <div className="order-v2-faq-grid">
          <div className="order-v2-faq-intro" data-reveal>
            <span className="eyebrow">BANTUAN PELANGGAN</span>
            <h2>Pertanyaan yang Sering Diajukan</h2>
            <p>
              Masih bingung soal durasi atau cara cek status pesanan? Temukan
              jawabannya di sini atau hubungi tim kami.
            </p>
            <Link className="btn btn-secondary" href="/kontak">
              Hubungi Kami →
            </Link>
          </div>

          <div
            className="order-v2-faq-list"
            data-reveal
            style={{ transitionDelay: '80ms' }}
          >
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`order-v2-faq-item${isOpen ? ' is-open' : ''}`}
                >
                  <button
                    type="button"
                    className="order-v2-faq-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <i
                      className="fa-solid fa-plus order-v2-faq-icon"
                      aria-hidden="true"
                    />
                  </button>
                  <div className="order-v2-faq-a-wrap">
                    <p className="order-v2-faq-a">{item.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="container order-v2-cta-wrap" data-reveal>
        <div className="order-v2-cta">
          <div>
            <h2>Sudah pernah menyerahkan laundry?</h2>
            <p>
              Pantau progres pengerjaan pakaian Anda secara langsung dengan kode
              pesanan dan nomor WhatsApp.
            </p>
          </div>
          <div className="order-v2-cta-actions">
            <Link href="/cek-status" className="btn order-v2-btn-primary">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
              &nbsp; Cek Status Pesanan
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
