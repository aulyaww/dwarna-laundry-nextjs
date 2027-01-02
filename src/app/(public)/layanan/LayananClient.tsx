'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

type CategoryKey = 'Semua' | 'Harian' | 'Cepat' | 'Item Khusus' | 'Satuan';

type ServiceItem = {
  nama: string;
  kategori: Exclude<CategoryKey, 'Semua'>;
  durasi: string;
  harga: string;
  deskripsi: string;
  foto: string;
  ikon: string;
  badge?: string;
};

const CATEGORIES: CategoryKey[] = [
  'Semua',
  'Harian',
  'Cepat',
  'Item Khusus',
  'Satuan',
];

const SERVICES: ServiceItem[] = [
  {
    nama: 'Reguler',
    kategori: 'Harian',
    durasi: '1 hari',
    harga: 'Rp 8.500/kg',
    deskripsi: 'Cuci bersih, wangi, dan lipat rapi untuk kebutuhan pakaian harian.',
    foto: 'reguler.jpg',
    ikon: 'fa-shirt',
    badge: 'Terlaris',
  },
  {
    nama: 'Express',
    kategori: 'Cepat',
    durasi: '2 – 8 jam',
    harga: 'Rp 25.000/kg',
    deskripsi: 'Solusi kilat saat Anda membutuhkan pakaian bersih dalam hitungan jam.',
    foto: 'express.jpg',
    ikon: 'fa-bolt',
    badge: 'Kilat',
  },
  {
    nama: 'Cuci Komplit',
    kategori: 'Harian',
    durasi: '1 hari',
    harga: 'Rp 10.500/kg',
    deskripsi: 'Paket lengkap cuci, kering, setrika rapi, dan dikemas siap pakai.',
    foto: 'cuci-komplit.jpg',
    ikon: 'fa-soap',
    badge: 'Favorit',
  },
  {
    nama: 'Bed Cover',
    kategori: 'Item Khusus',
    durasi: '2 hari',
    harga: 'Mulai Rp 35.000',
    deskripsi: 'Pencucian menyeluruh untuk bed cover agar kembali segar dan higienis.',
    foto: 'bed-cover.jpg',
    ikon: 'fa-bed',
  },
  {
    nama: 'Sepatu',
    kategori: 'Satuan',
    durasi: '2 hari',
    harga: 'Mulai Rp 50.000',
    deskripsi: 'Perawatan khusus sepatu agar bersih maksimal tanpa merusak bahan.',
    foto: 'sepatu.jpg',
    ikon: 'fa-shoe-prints',
  },
  {
    nama: 'Kemeja / Batik',
    kategori: 'Satuan',
    durasi: '1 hari',
    harga: 'Mulai Rp 20.000',
    deskripsi: 'Penanganan lembut untuk kemeja kerja, batik, dan pakaian formal.',
    foto: 'kemeja-batik.jpg',
    ikon: 'fa-shirt',
  },
  {
    nama: 'Selimut',
    kategori: 'Item Khusus',
    durasi: '2 hari',
    harga: 'Mulai Rp 20.000',
    deskripsi: 'Cuci bersih dan pengeringan optimal untuk berbagai ukuran selimut.',
    foto: 'selimut.jpg',
    ikon: 'fa-layer-group',
  },
  {
    nama: 'Karpet',
    kategori: 'Item Khusus',
    durasi: '5 hari',
    harga: 'Rp 35.000/meter',
    deskripsi: 'Pembersihan mendalam untuk karpet rumah maupun ruangan ibadah.',
    foto: 'karpet.jpg',
    ikon: 'fa-rug',
  },
];

export default function LayananClient() {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('Semua');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('.svc-v2 [data-reveal]');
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
      { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVICES.filter((item) => {
      const matchCat =
        activeCategory === 'Semua' || item.kategori === activeCategory;
      const matchQuery =
        !q ||
        item.nama.toLowerCase().includes(q) ||
        item.deskripsi.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [activeCategory, query]);

  return (
    <div className="svc-v2">
      {/* HERO */}
      <section className="svc-v2-hero">
        <div
          className="svc-v2-hero-bg"
          role="img"
          aria-label="Katalog layanan dWarna Laundry"
        />
        <div className="svc-v2-hero-overlay" />
        <div className="svc-v2-hero-ring r1" aria-hidden="true" />
        <div className="svc-v2-hero-ring r2" aria-hidden="true" />

        <div className="container svc-v2-hero-inner">
          <span className="svc-v2-kicker anim-fade-up">
            <span className="svc-v2-live-dot" aria-hidden="true" />
            KATALOG LAYANAN
          </span>
          <h1 className="anim-fade-up delay-1">Layanan Kami</h1>
          <p className="anim-fade-up delay-2">
            Pilih layanan laundry sesuai kebutuhan Anda — dari cucian harian
            hingga perawatan khusus yang bersih, rapi, dan wangi.
          </p>
          <div className="svc-v2-hero-stats anim-fade-up delay-3">
            <span>
              <i className="fa-solid fa-layer-group" aria-hidden="true" /> 8
              Pilihan Layanan
            </span>
            <span>
              <i className="fa-solid fa-tag" aria-hidden="true" /> Mulai Rp
              8.500/kg
            </span>
            <span>
              <i className="fa-solid fa-bolt" aria-hidden="true" /> Tersedia
              Express 2–8 Jam
            </span>
          </div>
        </div>
      </section>

      {/* FILTER BAR */}
      <section className="container svc-v2-filter-wrap">
        <div className="svc-v2-filter-bar">
          <div
            className="svc-v2-chips"
            role="tablist"
            aria-label="Filter kategori layanan"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`svc-v2-chip${active ? ' is-active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="svc-v2-search-box">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <input
              type="search"
              placeholder="Cari layanan..."
              aria-label="Cari layanan"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="svc-v2-result-meta">
          <span>
            Menampilkan <strong>{filtered.length}</strong> dari {SERVICES.length}{' '}
            layanan
          </span>
          {(activeCategory !== 'Semua' || query) && (
            <button
              type="button"
              className="svc-v2-reset-link"
              onClick={() => {
                setActiveCategory('Semua');
                setQuery('');
              }}
            >
              Reset filter
            </button>
          )}
        </div>
      </section>

      {/* SERVICE CARDS GRID */}
      <section className="container svc-v2-grid-section">
        {filtered.length > 0 ? (
          <div className="svc-v2-grid" key={`${activeCategory}-${query}`}>
            {filtered.map((item, idx) => (
              <article
                className="svc-v2-card"
                key={item.nama}
                style={{ animationDelay: `${idx * 55}ms` }}
              >
                <div className="svc-v2-card-media">
                  <img
                    src={`/images/mitra/${item.foto}`}
                    alt={`Layanan ${item.nama} dWarna Laundry`}
                  />
                  <span className="svc-v2-cat-tag">
                    {item.badge || item.kategori}
                  </span>
                  <span className="svc-v2-icon-badge" aria-hidden="true">
                    <i className={`fa-solid ${item.ikon}`} />
                  </span>
                </div>

                <div className="svc-v2-card-body">
                  <h3>{item.nama}</h3>
                  <p className="svc-v2-desc">{item.deskripsi}</p>

                  <div className="svc-v2-card-footer">
                    <span className="svc-v2-duration">
                      <i className="fa-regular fa-clock" aria-hidden="true" />{' '}
                      {item.durasi}
                    </span>
                    <span className="svc-v2-price">{item.harga}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="svc-v2-empty">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <h3>Layanan tidak ditemukan</h3>
            <p>Coba kata kunci lain atau pilih kategori Semua.</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setActiveCategory('Semua');
                setQuery('');
              }}
            >
              Tampilkan Semua Layanan
            </button>
          </div>
        )}
      </section>

      {/* GUARANTEE STRIP */}
      <section className="svc-v2-info-band">
        <div className="container svc-v2-info-grid">
          <div className="svc-v2-info-item" data-reveal>
            <span className="svc-v2-info-ico">
              <i className="fa-solid fa-circle-info" aria-hidden="true" />
            </span>
            <div>
              <b>Harga Transparan</b>
              <p>Estimasi harga dikonfirmasi jelas saat pakaian diserahkan.</p>
            </div>
          </div>

          <div
            className="svc-v2-info-item"
            data-reveal
            style={{ transitionDelay: '70ms' }}
          >
            <span className="svc-v2-info-ico">
              <i className="fa-solid fa-shirt" aria-hidden="true" />
            </span>
            <div>
              <b>Perawatan Teliti</b>
              <p>Bisa beri catatan khusus untuk pakaian putih atau sensitif.</p>
            </div>
          </div>

          <div
            className="svc-v2-info-item"
            data-reveal
            style={{ transitionDelay: '140ms' }}
          >
            <span className="svc-v2-info-ico">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            </span>
            <div>
              <b>Pantau Online</b>
              <p>Lacak progres Diterima hingga Selesai tanpa perlu login.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container svc-v2-cta-wrap" data-reveal>
        <div className="svc-v2-cta">
          <div>
            <h2>Belum yakin pilih layanan yang mana?</h2>
            <p>
              Tim dWarna Laundry siap membantu merekomendasikan paket terbaik
              sesuai jenis pakaian dan kebutuhan waktu Anda.
            </p>
          </div>
          <div className="svc-v2-cta-actions">
            <a
              href="https://wa.me/6285246299949"
              target="_blank"
              rel="noopener noreferrer"
              className="btn svc-v2-btn-primary"
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true" />
              &nbsp; Konsultasi WhatsApp
            </a>
            <Link href="/cara-order" className="btn svc-v2-btn-glass">
              Cara Order →
            </Link>
          </div>
        </div>

        <div className="svc-v2-back">
          <Link href="/" className="section-link">
            ← Kembali ke Beranda
          </Link>
        </div>
      </section>
    </div>
  );
}
