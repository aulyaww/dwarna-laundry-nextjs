# dWarna Laundry Palopo — Next.js + Supabase

Aplikasi web **dWarna Laundry Palopo** berbasis **Next.js (App Router) + Supabase (PostgreSQL & Auth)**, siap deploy gratis ke **Vercel** atau **Cloudflare Pages**.

## Struktur Utama

- `src/app/(public)/` — Beranda, Layanan, Cara Order, Kontak, Cek Status
- `src/app/admin/login/` — Login Admin (Supabase Auth)
- `src/app/admin/(panel)/` — Dashboard, Pesanan (+ Tambah, Detail, Nota), Pelanggan (+ Tambah, Edit, Hapus), Riwayat, Pemberitahuan, Akun Admin
- `src/lib/supabase/` — Client browser, server, dan middleware session
- `supabase/schema.sql` — Skema PostgreSQL + RLS + fungsi RPC `cek_status_pesanan`
- `supabase/seed.sql` — Data contoh opsional
- `public/images/` — Seluruh aset logo dan foto dari project PHP

## Langkah Setup Supabase & Jalankan Lokal

1. Buat project gratis di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, lalu jalankan isi file `supabase/schema.sql`.
3. *(Opsional)* Jalankan `supabase/seed.sql` untuk data simulasi.
4. Buka **Authentication → Users → Add user**, lalu buat akun email & password admin.
5. Salin `.env.example` menjadi `.env.local`, lalu isi:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` saat lokal)
6. Jalankan di terminal:
   ```bash
   npm.cmd run dev
   ```
7. Buka `http://localhost:3000` (publik) dan `http://localhost:3000/admin/login` (admin).

## Deploy Gratis ke Vercel

1. Push repo ke GitHub.
2. Import repo di [vercel.com](https://vercel.com) (Root Directory biarkan default `.`).
3. Tambahkan environment variables yang sama (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`).
4. Klik **Deploy**.
