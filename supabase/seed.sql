-- =====================================================================
-- dWarna Laundry Palopo — DATA CONTOH (Supabase / PostgreSQL)
-- Jalankan opsional setelah schema.sql pada database baru yang kosong.
-- =====================================================================

BEGIN;

-- 1. Data master layanan
INSERT INTO public.layanan (nama_layanan, harga_satuan, satuan) VALUES
  ('Reguler', 5000.00, 'kg'),
  ('Express', 8000.00, 'kg'),
  ('Setrika Saja', 4000.00, 'kg'),
  ('Bed Cover', 20000.00, 'pcs');

-- 2. Pelanggan dummy
INSERT INTO public.pelanggan (nama, no_whatsapp, alamat) VALUES
  ('Aulia (Contoh)', '081200000001', 'Palopo - Data simulasi'),
  ('Budi (Contoh)', '081300000002', 'Palopo - Data simulasi'),
  ('Citra (Contoh)', '081400000003', 'Palopo - Data simulasi'),
  ('Deni (Contoh)', '081500000004', 'Palopo - Data simulasi');

-- 3. Pesanan dummy
INSERT INTO public.pesanan (kode_pesanan, id_pelanggan, id_layanan, jumlah, total_harga, tanggal_masuk, estimasi_selesai, status, catatan)
SELECT 'DW0001', p.id_pelanggan, l.id_layanan, 5.00, 25000.00, '2026-10-10 09:00:00+08', '2026-10-12 17:00:00+08', 'Diterima', 'Data simulasi'
FROM public.pelanggan p JOIN public.layanan l ON l.nama_layanan = 'Reguler'
WHERE p.no_whatsapp = '081200000001';

INSERT INTO public.pesanan (kode_pesanan, id_pelanggan, id_layanan, jumlah, total_harga, tanggal_masuk, estimasi_selesai, status, catatan)
SELECT 'DW0002', p.id_pelanggan, l.id_layanan, 5.00, 40000.00, '2026-10-10 10:00:00+08', '2026-10-11 17:00:00+08', 'Diproses', 'Data simulasi'
FROM public.pelanggan p JOIN public.layanan l ON l.nama_layanan = 'Express'
WHERE p.no_whatsapp = '081300000002';

INSERT INTO public.pesanan (kode_pesanan, id_pelanggan, id_layanan, jumlah, total_harga, tanggal_masuk, estimasi_selesai, status, catatan)
SELECT 'DW0003', p.id_pelanggan, l.id_layanan, 3.00, 12000.00, '2026-10-11 08:00:00+08', '2026-10-12 17:00:00+08', 'Dikemas', 'Data simulasi'
FROM public.pelanggan p JOIN public.layanan l ON l.nama_layanan = 'Setrika Saja'
WHERE p.no_whatsapp = '081400000003';

INSERT INTO public.pesanan (kode_pesanan, id_pelanggan, id_layanan, jumlah, total_harga, tanggal_masuk, estimasi_selesai, status, catatan)
SELECT 'DW0004', p.id_pelanggan, l.id_layanan, 1.00, 20000.00, '2026-10-09 09:00:00+08', '2026-10-10 17:00:00+08', 'Selesai', 'Data simulasi'
FROM public.pelanggan p JOIN public.layanan l ON l.nama_layanan = 'Bed Cover'
WHERE p.no_whatsapp = '081500000004';

-- 4. Riwayat status dummy
INSERT INTO public.riwayat_status (id_pesanan, status_baru)
SELECT id_pesanan, status FROM public.pesanan WHERE kode_pesanan IN ('DW0001','DW0002','DW0003','DW0004');

COMMIT;

-- Akun Admin dibuat lewat Supabase Dashboard -> Authentication -> Users -> Add user
