import Link from 'next/link';

const HOME_SERVICES = [
  {
    nama: 'Reguler',
    desc: 'Perawatan sehari-hari',
    cls: 'service-reguler',
    icon: <i className="fa-solid fa-shirt" />,
  },
  {
    nama: 'Express',
    desc: 'Butuh lebih cepat',
    cls: 'service-express',
    icon: <i className="fa-solid fa-bolt" />,
  },
  {
    nama: 'Setrika Saja',
    desc: 'Rapi dan siap dipakai',
    cls: 'service-setrika',
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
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
    desc: 'Untuk perlengkapan tidur',
    cls: 'service-bedcover',
    icon: <i className="fa-solid fa-bed" />,
  },
];

export default function HomePage() {
  return (
    <>
      <section className="home-hero">
        <div
          className="hero-img"
          role="img"
          aria-label="Foto ilustrasi tumpukan laundry bersih"
        />
        <div className="hero-color" />
        <img
          className="hero-local-art"
          src="/images/products/towels-illustration.svg"
          alt="Ilustrasi lipatan handuk merah dan putih"
        />
        <div className="container hero-inside">
          <div className="hero-copy">
            <span className="hero-kicker">
              ✦ &nbsp; Selamat Datang di dWarna Laundry
            </span>
            <h1>
              Laundry Bersih,
              <br />
              Cepat dan <em>Terpercaya</em>
            </h1>
            <p>
              Solusi praktis untuk pakaian Anda setiap hari. Didukung aktivitas
              Anda dengan layanan laundry berkualitas, rapi, dan terpercaya.
            </p>
            <div className="hero-actions">
              <a href="#layanan" className="btn btn-light">
                Lihat Layanan &nbsp;→
              </a>
              <Link href="/cara-order" className="btn btn-outline-light">
                Cara Order
              </Link>
            </div>
          </div>
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
        </div>
      </section>

      <section
        className="benefits container"
        aria-label="Keunggulan dWarna Laundry"
      >
        <div className="benefit">
          <span className="benefit-ico">
            <i className="fa-solid fa-soap" />
          </span>
          <div>
            <b>Bersih &amp; Rapi</b>
            <small>Hasil maksimal</small>
          </div>
        </div>

        <div className="benefit">
          <span className="benefit-ico">
            <i className="fa-solid fa-tag" />
          </span>
          <div>
            <b>Harga Terjangkau</b>
            <small>Sesuai kualitas</small>
          </div>
        </div>

        <div className="benefit">
          <span className="benefit-ico">
            <i className="fa-solid fa-stopwatch" />
          </span>
          <div>
            <b>Proses Cepat</b>
            <small>Hemat waktu</small>
          </div>
        </div>

        <div className="benefit">
          <span className="benefit-ico">
            <i className="fa-solid fa-shield-halved" />
          </span>
          <div>
            <b>Aman &amp; Terpercaya</b>
            <small>Pakaian lebih terjaga</small>
          </div>
        </div>
      </section>

      <section className="container services-section" id="layanan">
        <div className="section-heading">
          <div>
            <span className="eyebrow">JENIS LAYANAN</span>
            <h2>Layanan Kami</h2>
            <p>Pilih layanan laundry sesuai kebutuhan Anda.</p>
          </div>
          <Link href="/layanan" className="section-link">
            Lihat Semua &nbsp;→
          </Link>
        </div>
        <div className="service-grid">
          {HOME_SERVICES.map((s) => (
            <article className="service-card" key={s.nama}>
              <div className={`service-photo ${s.cls}`}>
                <span className="service-overlay-icon">{s.icon}</span>
              </div>
              <div className="service-info">
                <div>
                  <h3>{s.nama}</h3>
                  <p>{s.desc}</p>
                </div>
                <Link
                  href="/kontak"
                  className="circle-link"
                  aria-label={`Info layanan ${s.nama}`}
                >
                  →
                </Link>
              </div>
              <p className="service-price">Harga sesuai konfirmasi mitra</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container home-process">
        <div>
          <span className="eyebrow">KENAPA DWARNA?</span>
          <h2>Laundry nyaman, tanpa ribet</h2>
          <p>
            Mulai dari pemesanan hingga pengambilan, kami ingin membantu Anda
            memantau proses laundry dengan lebih mudah.
          </p>
          <Link href="/cara-order" className="btn">
            Pelajari Cara Order &nbsp;→
          </Link>
        </div>
        <div className="process-visual">
          <span className="process-bubble b1">
            01
            <br />
            <small>Hubungi</small>
          </span>
          <span className="process-bubble b2">
            02
            <br />
            <small>Serahkan</small>
          </span>
          <span className="process-bubble b3">
            03
            <br />
            <small>Pantau</small>
          </span>
          <span className="process-bubble b4">
            04
            <br />
            <small>Selesai</small>
          </span>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-inner">
          <div>
            <span className="eyebrow">MUDAH &amp; PRAKTIS</span>
            <h2>Ingin tahu status laundry kamu?</h2>
            <p>Pantau proses laundry melalui halaman cek status pesanan.</p>
          </div>
          <Link href="/cek-status" className="btn btn-light">
            Cek Status &nbsp;→
          </Link>
        </div>
      </section>
    </>
  );
}
