import type { Metadata } from 'next';
import Link from 'next/link';
import { LAYANAN_KATALOG } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Layanan',
};

export default function LayananPage() {
  return (
    <section className="container services-section">
      <div className="section-heading">
        <div>
          <h2>Layanan Kami</h2>
          <p>Pilih layanan laundry sesuai kebutuhan Anda.</p>
        </div>
      </div>

      <div className="service-grid">
        {LAYANAN_KATALOG.map((item) => (
          <article className="service-card" key={item.nama}>
            <div
              className="service-photo"
              style={{
                backgroundImage: `url('/images/mitra/${item.foto}')`,
              }}
            >
              <span className="service-overlay-icon">
                <i className={`fa-solid ${item.ikon}`} />
              </span>
            </div>

            <div className="service-info">
              <div>
                <h3>{item.nama}</h3>
                <p>{item.durasi}</p>
              </div>
              <Link
                href="/kontak"
                className="circle-link"
                aria-label={`Tanya layanan ${item.nama}`}
              >
                →
              </Link>
            </div>

            <p className="service-price">{item.harga}</p>
          </article>
        ))}
      </div>

      <div style={{ marginTop: 35 }}>
        <Link href="/" className="section-link">
          ← Kembali ke Beranda
        </Link>
      </div>
    </section>
  );
}
