export type StatusPesanan = 'Diterima' | 'Diproses' | 'Dikemas' | 'Selesai';

export const STATUS_LIST: StatusPesanan[] = [
  'Diterima',
  'Diproses',
  'Dikemas',
  'Selesai',
];

export const LAYANAN_KATALOG = [
  { nama: 'Reguler', durasi: '1 hari', harga: 'Rp 8.500/kg', foto: 'reguler.jpg', ikon: 'fa-shirt' },
  { nama: 'Express', durasi: '2 - 8 jam', harga: 'Rp 25.000/kg', foto: 'express.jpg', ikon: 'fa-bolt' },
  { nama: 'Cuci Komplit', durasi: '1 hari', harga: 'Rp 10.500/kg', foto: 'cuci-komplit.jpg', ikon: 'fa-soap' },
  { nama: 'Bed Cover', durasi: '2 hari', harga: 'Mulai Rp 35.000', foto: 'bed-cover.jpg', ikon: 'fa-bed' },
  { nama: 'Sepatu', durasi: '2 hari', harga: 'Mulai Rp 50.000', foto: 'sepatu.jpg', ikon: 'fa-shoe-prints' },
  { nama: 'Kemeja / Batik', durasi: '1 hari', harga: 'Mulai Rp 20.000', foto: 'kemeja-batik.jpg', ikon: 'fa-shirt' },
  { nama: 'Selimut', durasi: '2 hari', harga: 'Mulai Rp 20.000', foto: 'selimut.jpg', ikon: 'fa-layer-group' },
  { nama: 'Karpet', durasi: '5 hari', harga: 'Rp 35.000/meter', foto: 'karpet.jpg', ikon: 'fa-rug' },
] as const;

export const FOTO_PER_LAYANAN: Record<string, string> = {
  reguler: 'reguler.jpg',
  express: 'express.jpg',
  'cuci komplit': 'cuci-komplit.jpg',
  'bed cover': 'bed-cover.jpg',
  sepatu: 'sepatu.jpg',
  'kemeja/batik': 'kemeja-batik.jpg',
  'kemeja / batik': 'kemeja-batik.jpg',
  selimut: 'selimut.jpg',
  karpet: 'karpet.jpg',
  'setrika saja': 'setrika.jpg',
};
