'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';
import { rupiah } from '@/lib/format';

type Pelanggan = { id_pelanggan: number; nama: string; no_whatsapp: string };
type Layanan = {
  id_layanan: number;
  nama_layanan: string;
  harga_satuan: number;
  satuan: string;
};

function generateKodePesanan(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `DW${yy}${mm}${dd}-${hex}`;
}

export default function TambahPesananPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Pelanggan[]>([]);
  const [services, setServices] = useState<Layanan[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [jumlah, setJumlah] = useState('1');
  const [estimasi, setEstimasi] = useState('');
  const [catatan, setCatatan] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const [{ data: cData }, { data: sData }] = await Promise.all([
          supabase
            .from('pelanggan')
            .select('id_pelanggan, nama, no_whatsapp')
            .order('nama'),
          supabase
            .from('layanan')
            .select('id_layanan, nama_layanan, harga_satuan, satuan')
            .order('id_layanan'),
        ]);
        setCustomers((cData as Pelanggan[]) || []);
        setServices((sData as Layanan[]) || []);
      } catch {
        setError('Konfigurasi Supabase belum diatur di .env.local.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const selectedService = services.find(
    (s) => String(s.id_layanan) === serviceId
  );
  const selectedCustomer = customers.find(
    (c) => String(c.id_pelanggan) === customerId
  );
  const qtyNum = Number(jumlah);
  const previewTotal =
    selectedService && Number.isFinite(qtyNum) && qtyNum > 0
      ? Math.round(qtyNum * Number(selectedService.harga_satuan) * 100) / 100
      : 0;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const qty = Number(jumlah);
    const service = services.find((s) => String(s.id_layanan) === serviceId);
    if (!customerId || !service) {
      setError('Pilih pelanggan dan layanan yang valid.');
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0 || qty > 100000) {
      setError('Jumlah/berat harus lebih dari 0.');
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const kode = generateKodePesanan();
      const total = Math.round(qty * Number(service.harga_satuan) * 100) / 100;

      const { data: inserted, error: insertErr } = await supabase
        .from('pesanan')
        .insert({
          kode_pesanan: kode,
          id_pelanggan: Number(customerId),
          id_layanan: Number(serviceId),
          id_pengelola: user?.id ?? null,
          jumlah: qty,
          total_harga: total,
          estimasi_selesai: estimasi ? new Date(estimasi).toISOString() : null,
          status: 'Diterima',
          catatan: catatan.trim() || null,
        })
        .select('id_pesanan')
        .single();

      if (insertErr || !inserted) {
        setError('Gagal menyimpan pesanan. Coba lagi.');
        setSubmitting(false);
        return;
      }

      await supabase.from('riwayat_status').insert({
        id_pesanan: inserted.id_pesanan,
        id_pengelola: user?.id ?? null,
        status_baru: 'Diterima',
      });

      router.push(`/admin/pesanan/${inserted.id_pesanan}`);
      router.refresh();
    } catch {
      setError('Terjadi kesalahan saat menyimpan pesanan.');
      setSubmitting(false);
    }
  }

  return (
    <div className="adm-v2">
      <section className="adm-v2-head">
        <div>
          <span className="adm-v2-eyebrow">INPUT PESANAN</span>
          <h1>Tambah Pesanan</h1>
          <p>Pilih pelanggan dan layanan, lalu simpan pesanan ke database.</p>
        </div>
        <Link className="btn btn-secondary" href="/admin/pesanan">
          ← Kembali ke Pesanan
        </Link>
      </section>

      {error && (
        <div role="alert" className="app-alert alert-error">
          {error}
        </div>
      )}
      {!loading && (customers.length === 0 || services.length === 0) && (
        <div className="app-alert alert-error">
          Tambahkan pelanggan dan data layanan terlebih dahulu.
        </div>
      )}

      <div className="adm-v2-split">
        <section className="adm-v2-card adm-v2-card-pad">
          <h2 className="adm-v2-section-title">Informasi Pesanan</h2>
          <form onSubmit={handleSubmit}>
            <div className="two-col-form">
              <div className="form-field">
                <label htmlFor="customer">Pelanggan</label>
                <select
                  id="customer"
                  required
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                >
                  <option value="">Pilih pelanggan</option>
                  {customers.map((c) => (
                    <option key={c.id_pelanggan} value={c.id_pelanggan}>
                      {c.nama} • {c.no_whatsapp}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="service">Layanan</label>
                <select
                  id="service"
                  required
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                >
                  <option value="">Pilih layanan</option>
                  {services.map((s) => (
                    <option key={s.id_layanan} value={s.id_layanan}>
                      {s.nama_layanan} — {rupiah(s.harga_satuan)}/{s.satuan}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="qty">
                  Berat/Jumlah{' '}
                  {selectedService ? `(${selectedService.satuan})` : ''}
                </label>
                <input
                  type="number"
                  id="qty"
                  required
                  min="0.01"
                  max="100000"
                  step="0.01"
                  value={jumlah}
                  onChange={(e) => setJumlah(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="estimate">Perkiraan Selesai (opsional)</label>
                <input
                  type="datetime-local"
                  id="estimate"
                  value={estimasi}
                  onChange={(e) => setEstimasi(e.target.value)}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="note">Catatan (opsional)</label>
              <textarea
                id="note"
                rows={4}
                maxLength={2000}
                placeholder="Contoh: pisahkan pakaian putih"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
              />
            </div>

            <div className="form-actions">
              <Link className="btn btn-secondary" href="/admin/pesanan">
                Batal
              </Link>
              <button
                className="btn"
                type="submit"
                disabled={
                  submitting || customers.length === 0 || services.length === 0
                }
              >
                <i className="fa-solid fa-floppy-disk" aria-hidden="true" />
                &nbsp; {submitting ? 'Menyimpan...' : 'Simpan Pesanan'}
              </button>
            </div>
          </form>
        </section>

        {/* Live Summary Preview */}
        <aside className="adm-v2-card adm-v2-card-pad adm-v2-summary">
          <span className="adm-v2-eyebrow">RINGKASAN ESTIMASI</span>
          <h3>Pratinjau Pesanan</h3>
          <div className="adm-v2-summary-list">
            <div>
              <small>Pelanggan</small>
              <b>{selectedCustomer ? selectedCustomer.nama : 'Belum dipilih'}</b>
            </div>
            <div>
              <small>WhatsApp</small>
              <b>{selectedCustomer ? selectedCustomer.no_whatsapp : '–'}</b>
            </div>
            <div>
              <small>Layanan</small>
              <b>
                {selectedService ? selectedService.nama_layanan : 'Belum dipilih'}
              </b>
            </div>
            <div>
              <small>Jumlah</small>
              <b>
                {Number.isFinite(qtyNum) && qtyNum > 0 ? qtyNum : 0}{' '}
                {selectedService?.satuan ?? ''}
              </b>
            </div>
          </div>

          <div className="adm-v2-summary-total">
            <small>Estimasi Harga Layanan</small>
            <strong>{rupiah(previewTotal)}</strong>
          </div>

          <p className="inline-help" style={{ marginTop: 12 }}>
            Kode pesanan dibuat otomatis saat disimpan. Tidak ada fitur
            pembayaran online.
          </p>
        </aside>
      </div>
    </div>
  );
}
