import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Cara Order',
};

export default function CaraOrderPage() {
  return (
    <>
      <section className="page-head page-head-light cara-order-banner">
        <div className="container">
          <span className="eyebrow">CARA PEMESANAN</span>
          <h1>Cara Order Laundry</h1>
          <p>Mudah, cepat, dan praktis</p>
        </div>
      </section>
      <div className="container page-layout">
        <section className="order-steps" aria-label="Empat langkah pemesanan">
          <div className="order-step">
            <span className="step-icon">
              <i className="fa-solid fa-phone" />
            </span>
            <span className="step-no">01</span>
            <h3>Hubungi Kami</h3>
            <p>Pesan melalui WhatsApp atau datang langsung ke toko.</p>
          </div>
          <div className="step-arrow">›</div>
          <div className="order-step">
            <span className="step-icon">
              <i className="fa-solid fa-list-check" />
            </span>
            <span className="step-no">02</span>
            <h3>Pilih Layanan</h3>
            <p>Pilih layanan yang sesuai dengan kebutuhan Anda.</p>
          </div>
          <div className="step-arrow">›</div>
          <div className="order-step">
            <span className="step-icon">
              <i className="fa-solid fa-motorcycle" />
            </span>
            <span className="step-no">03</span>
            <h3>Antar / Ambil</h3>
            <p>
              Serahkan pakaian ke toko atau gunakan layanan antar jika tersedia.
            </p>
          </div>
          <div className="step-arrow">›</div>
          <div className="order-step">
            <span className="step-icon">
              <i className="fa-solid fa-magnifying-glass" />
            </span>
            <span className="step-no">04</span>
            <h3>Pantau Status</h3>
            <p>Cek status melalui website sebelum mengambil pesanan.</p>
          </div>
        </section>

        <section className="faq-card">
          <div className="section-heading">
            <div>
              <span className="eyebrow">BANTUAN PELANGGAN</span>
              <h2>Pertanyaan yang Sering Diajukan</h2>
            </div>
            <Link className="section-link" href="/kontak">
              Hubungi Kami →
            </Link>
          </div>
          <details>
            <summary>Berapa lama proses laundry?</summary>
            <p>
              Estimasi pengerjaan menyesuaikan jenis layanan dan akan
              dikonfirmasi oleh pihak laundry.
            </p>
          </details>
          <details>
            <summary>Apakah ada layanan antar jemput?</summary>
            <p>
              Ketersediaan antar jemput bisa ditanyakan langsung kepada
              pengelola.
            </p>
          </details>
          <details>
            <summary>Apakah perlu akun untuk melihat status pesanan?</summary>
            <p>
              Tidak. Gunakan kode pesanan dan nomor WhatsApp yang terdaftar pada
              halaman Cek Status.
            </p>
          </details>
          <details>
            <summary>Bagaimana cara mengecek status laundry?</summary>
            <p>
              Pelanggan dapat memasukkan kode pesanan dan melakukan verifikasi
              nomor WhatsApp pada halaman cek status.
            </p>
          </details>
        </section>
      </div>
    </>
  );
}
