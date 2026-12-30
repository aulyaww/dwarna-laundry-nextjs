import Link from 'next/link';

export default function PublicFooter() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link className="brand footer-brand" href="/">
            <img src="/images/logo/logo-mitra.jpg" alt="" />
            <span>
              <b>dWarna</b>
              <small>Laundry</small>
            </span>
          </Link>
          <p>
            Laundry bersih, cepat, dan terpercaya. Solusi praktis perawatan
            pakaian Anda di Palopo.
          </p>
        </div>
        <div>
          <h4>Jelajahi</h4>
          <Link href="/">Beranda</Link>
          <Link href="/layanan">Layanan</Link>
          <Link href="/cara-order">Cara Order</Link>
        </div>
        <div>
          <h4>Bantuan</h4>
          <Link href="/cek-status">Cek Status</Link>
          <Link href="/kontak">Kontak</Link>
          <Link href="/admin/login">Login Pengelola</Link>
        </div>
        <div>
          <h4>Alamat</h4>
          <p>
            Palopo, Sulawesi Selatan
            <br />
            <small>Jl. Tociung, Kel. Surutanga, Kec Wara Timur.</small>
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} dWarna Laundry Palopo.</span>
      </div>
    </footer>
  );
}
