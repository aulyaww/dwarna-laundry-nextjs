-- =====================================================================
-- dWarna Laundry Palopo — Skema Supabase (PostgreSQL)
-- Migrasi dari MySQL database/schema.sql (Native PHP)
-- Jalankan sekali di Supabase Dashboard -> SQL Editor
-- =====================================================================

-- Enum status pesanan & notifikasi
DO $$ BEGIN
  CREATE TYPE status_pesanan AS ENUM ('Diterima', 'Diproses', 'Dikemas', 'Selesai');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE status_pengiriman AS ENUM ('Disiapkan', 'Disalin', 'Dikirim Manual');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 1. Tabel pelanggan
CREATE TABLE IF NOT EXISTS public.pelanggan (
  id_pelanggan BIGSERIAL PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  no_whatsapp VARCHAR(20) NOT NULL,
  alamat TEXT,
  aktif BOOLEAN NOT NULL DEFAULT TRUE,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel layanan
CREATE TABLE IF NOT EXISTS public.layanan (
  id_layanan BIGSERIAL PRIMARY KEY,
  nama_layanan VARCHAR(100) NOT NULL,
  harga_satuan NUMERIC(12,2) NOT NULL DEFAULT 0,
  satuan VARCHAR(20) NOT NULL DEFAULT 'kg'
);

-- 3. Tabel pesanan
CREATE TABLE IF NOT EXISTS public.pesanan (
  id_pesanan BIGSERIAL PRIMARY KEY,
  kode_pesanan VARCHAR(30) NOT NULL UNIQUE,
  id_pelanggan BIGINT NOT NULL REFERENCES public.pelanggan(id_pelanggan) ON DELETE RESTRICT,
  id_layanan BIGINT NOT NULL REFERENCES public.layanan(id_layanan) ON DELETE RESTRICT,
  id_pengelola UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  jumlah NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_harga NUMERIC(12,2) NOT NULL DEFAULT 0,
  tanggal_masuk TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  estimasi_selesai TIMESTAMPTZ,
  status status_pesanan NOT NULL DEFAULT 'Diterima',
  catatan TEXT
);

-- 4. Tabel riwayat_status
CREATE TABLE IF NOT EXISTS public.riwayat_status (
  id_riwayat BIGSERIAL PRIMARY KEY,
  id_pesanan BIGINT NOT NULL REFERENCES public.pesanan(id_pesanan) ON DELETE CASCADE,
  id_pengelola UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status_baru status_pesanan NOT NULL,
  berubah_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel notifikasi (pesan WhatsApp disiapkan/disalin manual)
CREATE TABLE IF NOT EXISTS public.notifikasi (
  id_notifikasi BIGSERIAL PRIMARY KEY,
  id_pesanan BIGINT NOT NULL REFERENCES public.pesanan(id_pesanan) ON DELETE CASCADE,
  id_pengelola UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  kanal VARCHAR(20) NOT NULL DEFAULT 'WhatsApp',
  pesan TEXT NOT NULL,
  status_pengiriman status_pengiriman NOT NULL DEFAULT 'Disiapkan',
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  dikirim_pada TIMESTAMPTZ
);

-- Index untuk mempercepat pencarian
CREATE INDEX IF NOT EXISTS idx_pesanan_kode ON public.pesanan(kode_pesanan);
CREATE INDEX IF NOT EXISTS idx_pesanan_status ON public.pesanan(status);
CREATE INDEX IF NOT EXISTS idx_pesanan_tanggal ON public.pesanan(tanggal_masuk DESC);
CREATE INDEX IF NOT EXISTS idx_riwayat_pesanan ON public.riwayat_status(id_pesanan);
CREATE INDEX IF NOT EXISTS idx_notifikasi_pesanan ON public.notifikasi(id_pesanan);

-- =====================================================================
-- Row Level Security (RLS)
-- Hanya admin yang sudah login (authenticated) yang bisa mengelola data.
-- Publik TIDAK bisa membaca daftar pelanggan/pesanan secara langsung.
-- =====================================================================
ALTER TABLE public.pelanggan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.layanan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pesanan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.riwayat_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifikasi ENABLE ROW LEVEL SECURITY;

-- Kebijakan admin (authenticated)
DROP POLICY IF EXISTS "Admin kelola pelanggan" ON public.pelanggan;
CREATE POLICY "Admin kelola pelanggan" ON public.pelanggan
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin kelola layanan" ON public.layanan;
CREATE POLICY "Admin kelola layanan" ON public.layanan
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Publik baca layanan" ON public.layanan;
CREATE POLICY "Publik baca layanan" ON public.layanan
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Admin kelola pesanan" ON public.pesanan;
CREATE POLICY "Admin kelola pesanan" ON public.pesanan
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin kelola riwayat" ON public.riwayat_status;
CREATE POLICY "Admin kelola riwayat" ON public.riwayat_status
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin kelola notifikasi" ON public.notifikasi;
CREATE POLICY "Admin kelola notifikasi" ON public.notifikasi
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =====================================================================
-- Fungsi RPC Publik: cek_status_pesanan
-- Aman untuk pengguna tanpa login (anon). Hanya mengembalikan 1 baris
-- jika kode_pesanan DAN no_whatsapp cocok persis.
-- =====================================================================
CREATE OR REPLACE FUNCTION public.cek_status_pesanan(
  p_kode TEXT,
  p_whatsapp TEXT
)
RETURNS TABLE (
  kode_pesanan VARCHAR,
  status status_pesanan,
  tanggal_masuk TIMESTAMPTZ,
  estimasi_selesai TIMESTAMPTZ,
  pelanggan VARCHAR,
  nama_layanan VARCHAR
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    o.kode_pesanan,
    o.status,
    o.tanggal_masuk,
    o.estimasi_selesai,
    p.nama AS pelanggan,
    l.nama_layanan
  FROM public.pesanan o
  JOIN public.pelanggan p ON p.id_pelanggan = o.id_pelanggan
  JOIN public.layanan l ON l.id_layanan = o.id_layanan
  WHERE UPPER(TRIM(o.kode_pesanan)) = UPPER(TRIM(p_kode))
    AND TRIM(p.no_whatsapp) = TRIM(p_whatsapp)
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.cek_status_pesanan(TEXT, TEXT) TO anon, authenticated;

-- Hak akses tabel (diperlukan oleh beberapa project Supabase terbaru)
GRANT SELECT ON public.layanan TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.pelanggan,
  public.layanan,
  public.pesanan,
  public.riwayat_status,
  public.notifikasi
TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
