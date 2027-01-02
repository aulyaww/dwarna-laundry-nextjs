import Link from 'next/link';
import { HomeFaqAccordion, HomeScrollReveal } from '@/components/HomeMotion';

const BENEFITS = [
  {
    icon: 'fa-soap',
    title: 'Bersih & Rapi',
    desc: 'Hasil cuci higienis & wangi',
  },
  {
    icon: 'fa-tag',
    title: 'Harga Terjangkau',
    desc: 'Transparan sesuai layanan',
  },
  {
    icon: 'fa-stopwatch',
    title: 'Proses Cepat',
    desc: 'Tersedia layanan Express',
  },
  {
    icon: 'fa-shield-halved',
    title: 'Aman & Terpercaya',
    desc: 'Pakaian terpisah & terjaga',
  },
];

const MARQUEE_ITEMS = [
  { icon: 'fa-sparkles', text: 'Bersih Higienis' },
  { icon: 'fa-wind', text: 'Wangi Tahan Lama' },
  { icon: 'fa-bolt', text: 'Layanan Express' },
  { icon: 'fa-shirt', text: 'Setrika Rapi Siap Pakai' },
  { icon: 'fa-magnifying-glass', text: 'Cek Status Online' },
  { icon: 'fa-location-dot', text: 'Palopo • Buka Setiap Hari' },
];

const HOME_SERVICES = [
  {
    nama: 'Reguler',
    desc: 'Perawatan pakaian sehari-hari',
    tag: 'Favorit',
    durasi: '± 1 hari',
    foto: '/images/mitra/reguler.jpg',
    icon: <i className="fa-solid fa-shirt" />,
  },
  {
    nama: 'Express',
    desc: 'Untuk kebutuhan mendesak & cepat',
    tag: 'Cepat',
    durasi: '2 – 8 jam',
    foto: '/images/mitra/express.jpg',
    icon: <i className="fa-solid fa-bolt" />,
  },
  {
    nama: 'Setrika Saja',
    desc: 'Halus, rapi, dan siap dipakai',
    tag: 'Praktis',
    durasi: '± 1 hari',
    foto: '/images/mitra/setrika.jpg',
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 15h18l-2 5H5l-2-5Z" />
        <path d="M4 15c1-5 4-8 10-8 4 0 6 3 6 8" />
        <path d="M8 8V5h5v2" />
      </svg>
    ),
  },
  {
    nama: 'Bed Cover',
    desc: 'Cuci bersih perlengkapan tidur',
    tag: 'Khusus',
    durasi: '± 2 hari',
    foto: '/images/mitra/bed-cover.jpg',
    icon: <i className="fa-solid fa-bed" />,
  },
];

const STEPS = [
  {
    num: '01',
    icon: 'fa-brands fa-whatsapp',
    title: 'Hubungi Kami',
    desc: 'Konsultasi via WhatsApp atau langsung datang ke outlet dWarna.',
  },
  {
    num: '02',
    icon: 'fa-solid fa-basket-shopping',
    title: 'Serahkan Pakaian',
    desc: 'Tim kami mendata jenis layanan dan memberi kode pesanan unik.',
  },
  {
    num: '03',
    icon: 'fa-solid fa-magnifying-glass',
    title: 'Pantau Status',
    desc: 'Cek progres Diterima → Diproses → Dikemas langsung di website.',
  },
  {
    num: '04',
    icon: 'fa-solid fa-circle-check',
    title: 'Siap Diambil',
    desc: 'Pakaian bersih, rapi, dan wangi siap menemani aktivitas Anda.',
  },
];

export default function HomePage() {
  return (
    <div className="home-v2">
      <HomeScrollReveal />

      {/* HERO SECTION */}
      <section className="home-v2-hero">
        <div
          className="home-v2-hero-bg"
          role="img"
          aria-label="Foto tumpukan handuk dan laundry bersih dWarna Laundry"
        />
        <div className="home-v2-hero-overlay" />
        <div className="home-v2-hero-glow" aria-hidden="true" />
        <div className="home-v2-hero-ring r1" aria-hidden="true" />
        <div className="home-v2-hero-ring r2" aria-hidden="true" />

        <div className="container home-v2-hero-inner">
          <div className="home-v2-hero-copy">
            <span className="home-v2-kicker anim-fade-up">
              <span className="home-v2-live-dot" aria-hidden="true" />
              Selamat Datang di dWarna Laundry Palopo
            </span>

            <h1 className="anim-fade-up delay-1">
              Laundry Bersih,
              <br />
              Cepat dan <em>Terpercaya</em>
            </h1>

            <p className="home-v2-lead anim-fade-up delay-2">
              Solusi praktis untuk perawatan pakaian Anda setiap hari. Rapi,
              wangi, dan mudah dipantau langsung dari HP kapan saja.
            </p>

            <div className="home-v2-hero-actions anim-fade-up delay-3">
              <a href="#layanan" className="btn home-v2-btn-primary">
                Lihat Layanan &nbsp;
                <i className="fa-solid fa-arrow-down" aria-hidden="true" />
              </a>
              <Link href="/cek-status" className="btn home-v2-btn-glass">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                &nbsp; Cek Status
              </Link>
              <Link href="/cara-order" className="home-v2-btn-text">
                Cara Order &nbsp;→
              </Link>
            </div>

            <div className="home-v2-hero-metrics anim-fade-up delay-4">
              <div>
                <strong>07.00 – 22.00</strong>
                <span>Buka Setiap Hari (WITA)</span>
              </div>
              <span className="home-v2-metric-sep" aria-hidden="true" />
              <div>
                <strong>8+ Layanan</strong>
                <span>Harian &amp; Item Khusus</span>
              </div>
              <span className="home-v2-metric-sep" aria-hidden="true" />
              <div>
                <strong>Real-Time</strong>
                <span>Tracking Tanpa Login</span>
              </div>
            </div>
          </div>

          <div className="home-v2-hero-floats" aria-hidden="true">
            <div className="home-v2-float-card f1">
              <span className="home-v2-float-ico is-red">
                <i className="fa-solid fa-circle-check" />
              </span>
              <div>
                <b>Status Live</b>
                <small>Pantau progres laundry Anda</small>
              </div>
            </div>

            <div className="home-v2-float-card f2">
              <span className="home-v2-float-ico is-green">
                <i className="fa-solid fa-wind" />
              </span>
              <div>
                <b>Wangi &amp; Higienis</b>
                <small>Perawatan rapi setiap cucian</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING BENEFITS BAR */}
      <section className="container home-v2-benefits-wrap" aria-label="Keunggulan dWarna Laundry">
        <div className="home-v2-benefits">
          {BENEFITS.map((b, i) => (
            <div
              className="home-v2-benefit"
              key={b.title}
              data-reveal
              style={{ transitionDelay: `${i * 70}ms` }}
            >
              <span className="home-v2-benefit-ico">
                <i className={`fa-solid ${b.icon}`} aria-hidden="true" />
              </span>
              <div>
                <b>{b.title}</b>
                <small>{b.desc}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SUBTLE MARQUEE STRIP */}
      <div className="home-v2-marquee" aria-hidden="true">
        <div className="home-v2-marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span className="home-v2-marquee-item" key={idx}>
              <i className={`fa-solid ${item.icon}`} />
              {item.text}
            </span>
          ))}
        </div>
      </div>

      {/* SERVICES SECTION */}
      <section className="container home-v2-section" id="layanan">
        <div className="home-v2-heading" data-reveal>
          <div>
            <span className="eyebrow">JENIS LAYANAN</span>
            <h2>Layanan Kami</h2>
            <p>Pilih paket laundry yang paling sesuai dengan kebutuhan Anda.</p>
          </div>
          <Link href="/layanan" className="home-v2-link-pill">
            Lihat Semua Layanan &nbsp;→
          </Link>
        </div>

        <div className="home-v2-service-grid">
          {HOME_SERVICES.map((s, idx) => (
            <article
              className="home-v2-service-card"
              key={s.nama}
              data-reveal
              style={{ transitionDelay: `${idx * 80}ms` }}
            >
              <div className="home-v2-service-media">
                <img src={s.foto} alt={`Layanan ${s.nama} dWarna Laundry`} />
                <span className="home-v2-service-tag">{s.tag}</span>
                <span className="home-v2-service-badge" aria-hidden="true">
                  {s.icon}
                </span>
              </div>
              <div className="home-v2-service-body">
                <h3>{s.nama}</h3>
                <p>{s.desc}</p>
                <div className="home-v2-service-meta">
                  <span className="home-v2-duration">
                    <i className="fa-regular fa-clock" aria-hidden="true" />{' '}
                    {s.durasi}
                  </span>
                  <span className="home-v2-price-note">
                    Konfirmasi mitra
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* PROCESS SECTION */}
      <section className="home-v2-process-band">
        <div className="container">
          <div className="home-v2-heading home-v2-heading--center" data-reveal>
            <div>
              <span className="eyebrow">KENAPA DWARNA?</span>
              <h2>Laundry Nyaman, Tanpa Ribet</h2>
              <p>
                Empat langkah mudah dari penyerahan pakaian hingga siap diambil.
              </p>
            </div>
          </div>

          <div className="home-v2-steps">
            <div className="home-v2-steps-line" aria-hidden="true" />
            {STEPS.map((st, idx) => (
              <div
                className="home-v2-step"
                key={st.num}
                data-reveal
                style={{ transitionDelay: `${idx * 90}ms` }}
              >
                <div className="home-v2-step-top">
                  <span className="home-v2-step-ico">
                    <i className={st.icon} aria-hidden="true" />
                  </span>
                  <span className="home-v2-step-num">{st.num}</span>
                </div>
                <h3>{st.title}</h3>
                <p>{st.desc}</p>
              </div>
            ))}
          </div>

          <div className="home-v2-process-cta" data-reveal>
            <Link href="/cara-order" className="btn">
              Pelajari Cara Order Lengkap &nbsp;→
            </Link>
          </div>
        </div>
      </section>

      {/* MINI FAQ SECTION */}
      <section className="container home-v2-section home-v2-faq-section">
        <div className="home-v2-faq-grid">
          <div className="home-v2-faq-intro" data-reveal>
            <span className="eyebrow">TANYA JAWAB</span>
            <h2>Pertanyaan Umum</h2>
            <p>
              Informasi cepat seputar layanan, estimasi pengerjaan, dan cara
              memantau pesanan laundry Anda.
            </p>
            <div className="home-v2-faq-contact">
              <a
                href="https://wa.me/6285246299949"
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
              >
                <i className="fa-brands fa-whatsapp" aria-hidden="true" />
                &nbsp; Tanya via WhatsApp
              </a>
              <Link href="/kontak" className="section-link">
                Lihat Alamat &amp; Kontak →
              </Link>
            </div>
          </div>

          <div data-reveal style={{ transitionDelay: '100ms' }}>
            <HomeFaqAccordion />
          </div>
        </div>
      </section>

      {/* CTA TRACKING BAND */}
      <section className="container home-v2-cta-wrap" data-reveal>
        <div className="home-v2-cta">
          <div className="home-v2-cta-ring" aria-hidden="true" />
          <div className="home-v2-cta-copy">
            <span className="home-v2-kicker">
              <span className="home-v2-live-dot" aria-hidden="true" />
              MUDAH &amp; PRAKTIS
            </span>
            <h2>Ingin tahu status laundry kamu?</h2>
            <p>
              Masukkan kode pesanan dan nomor WhatsApp Anda untuk melihat
              tahapan pengerjaan secara langsung tanpa perlu login.
            </p>
          </div>
          <div className="home-v2-cta-actions">
            <Link href="/cek-status" className="btn home-v2-btn-primary">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
              &nbsp; Cek Status Sekarang
            </Link>
            <a
              href="https://wa.me/6285246299949"
              target="_blank"
              rel="noopener noreferrer"
              className="btn home-v2-btn-glass"
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true" />
              &nbsp; Hubungi Outlet
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
