import type { StatusPesanan } from './constants';

export function rupiah(value: number | string | null | undefined): string {
  const num = Number(value ?? 0);
  return 'Rp ' + num.toLocaleString('id-ID', { maximumFractionDigits: 0 });
}

export function waktu(value: string | null | undefined): string {
  if (!value) return '–';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '–';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function statusClass(status: string): string {
  switch (status as StatusPesanan) {
    case 'Selesai':
      return 'green';
    case 'Dikemas':
      return 'blue';
    case 'Diproses':
      return 'amber';
    default:
      return 'red';
  }
}

export function normalizeWhatsApp(raw: string): string {
  let wa = raw.replace(/\D+/g, '');
  if (wa.startsWith('0')) {
    wa = '62' + wa.slice(1);
  } else if (wa.startsWith('8')) {
    wa = '62' + wa;
  }
  return wa;
}

export function buildNotaText(order: {
  kode_pesanan: string;
  tanggal_masuk: string;
  pelanggan_nama: string;
  no_whatsapp: string;
  nama_layanan: string;
  jumlah: number | string;
  satuan: string;
  total_harga: number | string;
  estimasi_selesai: string | null;
  catatan: string | null;
}): string {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
    'http://localhost:3000';

  return (
    `dWARNA LAUNDRY PALOPO\n` +
    `NOTA PESANAN\n` +
    `------------------------------\n` +
    `No. Nota: ${order.kode_pesanan}\n` +
    `Tanggal: ${waktu(order.tanggal_masuk)}\n` +
    `Nama: ${order.pelanggan_nama}\n` +
    `WhatsApp: ${order.no_whatsapp}\n` +
    `------------------------------\n` +
    `Layanan: ${order.nama_layanan}\n` +
    `Jumlah: ${order.jumlah} ${order.satuan}\n` +
    `Estimasi Harga: ${rupiah(order.total_harga)}\n` +
    `Estimasi Selesai: ${waktu(order.estimasi_selesai)}\n` +
    `Catatan: ${order.catatan || '-'}\n` +
    `------------------------------\n` +
    `CEK STATUS LAUNDRY\n` +
    `${siteUrl}/cek-status\n\n` +
    `Kode Pesanan: ${order.kode_pesanan}\n` +
    `Gunakan nomor WhatsApp yang terdaftar.\n\n` +
    `Terima kasih telah mempercayakan laundry Anda kepada dWarna Laundry!`
  );
}

export function buildSelesaiMessage(pelangganNama: string, kodePesanan: string): string {
  return (
    `Halo Kak ${pelangganNama}!\n\n` +
    `Kabar baik dari dWarna Laundry!\n\n` +
    `Pesanan laundry Kakak dengan kode ${kodePesanan} sudah selesai dan siap diambil di dWarna Laundry.\n\n` +
    `Terima kasih sudah mempercayakan pakaian Kakak kepada kami. Kami tunggu kedatangannya!\n\n` +
    `Salam hangat,\n` +
    `dWarna Laundry`
  );
}
