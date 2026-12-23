# Setup & Panduan Sinkronisasi Database Server (Supabase Free Tier)

Panduan ini menghubungkan data antara:
1. **Admin Panel**: `https://admin.elinboendbridal.com/` (`d:\01_Projects\elinboendbridaladmin`)
2. **Main Storefront**: `https://www.elinboendbridal.com/` (`D:\01_Projects\Elinboendbridal`)

Keduanya memakai **satu database PostgreSQL bersama di Supabase**. Admin menyimpan perubahan ke server, lalu storefront membaca tabel yang sama. Produk dan artikel yang masih publik diperbarui melalui Supabase Realtime; baris draft atau produk tersembunyi tetap dilindungi RLS.

---

## 1. Buat Proyek Supabase (Gratis)
Jika sudah ada project Supabase yang dipakai file `.env`, gunakan project itu—jangan membuat project kedua. Admin dan storefront harus memakai **Project URL yang sama**.

1. Buka [https://supabase.com](https://supabase.com) dan login/daftar (bisa pakai GitHub).
2. Klik **New project**.
3. Isi formulir:
   - **Name**: `elinboend-bridal`
   - **Database Password**: buat password yang aman dan simpan.
   - **Region**: Pilih **Singapore (`ap-southeast-1`)** agar akses dari Indonesia super cepat.
   - **Pricing Plan**: **Free**.
4. Klik **Create new project** dan tunggu ~1-2 menit hingga status database aktif.

---

## 2. Salin Kredensial API
1. Di dashboard Supabase, buka menu **Project Settings** (ikon gerigi di kiri bawah) → **API**.
2. Salin 2 nilai berikut:
   - **Project URL** (contoh: `https://xyzcompany.supabase.co`)
   - **anon / publishable key** (public key di bagian *Project API keys*)

   Jangan masukkan database password atau `service_role` / secret key ke aplikasi Vite. Nilai `VITE_*` masuk ke JavaScript yang dikirim ke browser.

---

## 3. Jalankan Database Schema & Initial Data
Sebelum menjalankan schema, buka **Authentication → Settings** dan matikan **Allow new users to sign up**. Schema memberi hak admin kepada semua user terautentikasi selama `admin_emails` masih kosong; daftar email admin di Langkah 3B harus diisi sebelum user lain dibuat.

Lalu buka menu **SQL Editor** (ikon terminal/SQL di menu kiri):

### Langkah 3A: Jalankan Schema
1. Klik **New query**.
2. Buka file [`supabase/schema.sql`](../supabase/schema.sql).
3. Salin seluruh isinya, tempel ke SQL Editor Supabase, lalu klik **Run** (tombol hijau).
   > *Ini membuat tabel `products`, `articles`, allowlist admin, kebijakan Row Level Security (RLS), bucket Storage `media`, serta publikasi Realtime untuk tabel produk dan artikel.*
   > *Untuk database yang sudah pernah dipakai, jalankan [`supabase/migrations/20261224_disable_purchase_availability.sql`](../supabase/migrations/20261224_disable_purchase_availability.sql), [`supabase/migrations/20261224_add_product_video.sql`](../supabase/migrations/20261224_add_product_video.sql), dan [`supabase/migrations/20261224_add_product_spec_visibility.sql`](../supabase/migrations/20261224_add_product_spec_visibility.sql). Migration video menambahkan `video_url` dan memberi batas 20 MB pada bucket media; pastikan batas upload proyek Supabase juga mengizinkan minimal 20 MB. Migration visibility mempertahankan kedua spesifikasi agar tetap tampil secara default. Harga purchase historis tetap tersimpan.*

### Langkah 3B: Daftarkan Email Admin Anda
Jalankan query singkat berikut di SQL Editor (ganti dengan email admin Anda):
```sql
insert into public.admin_emails (email)
values ('admin@elinboendbridal.com')
on conflict do nothing;
```
Jalankan langkah ini sebelum membuat atau mengizinkan akun lain masuk. Jika `admin_emails` masih kosong, schema saat ini menganggap semua user Supabase yang sudah login sebagai admin. Untuk satu admin, nonaktifkan **Authentication → Settings → Allow new users to sign up** agar orang lain tidak dapat membuat akun sendiri.

### Langkah 3C: Jalankan Initial Data Seed (Opsional tapi Direkomendasikan)
1. Klik **New query** baru.
2. Buka file [`supabase/seed.sql`](../supabase/seed.sql).
3. Salin seluruh isinya, tempel ke SQL Editor Supabase, lalu klik **Run**.
   > *Database Anda sekarang langsung terisi 8 gaun/dress couture awal dan 3 artikel bridal journal.*

### Langkah 3D: Pastikan Realtime Aktif
Schema di atas menambahkan `products` dan `articles` ke publikasi `supabase_realtime`. Verifikasi di **SQL Editor** dengan query ini:
```sql
select schemaname, tablename
from pg_publication_tables
where pubname = 'supabase_realtime'
  and schemaname = 'public'
  and tablename in ('products', 'articles');
```
Hasilnya harus berisi dua baris. Jika schema lama sudah pernah dijalankan, jalankan ulang seluruh `supabase/schema.sql`, lalu cek lagi. Supabase Realtime juga harus berstatus aktif di **Project Settings → Realtime**.

---

## 4. Buat Akun Login Admin di Supabase Auth
1. Di menu kiri Supabase, klik **Authentication** → **Users**.
2. Klik **Add user** → **Create user**.
3. Masukkan:
   - **Email**: sama persis dengan yang Anda daftarkan di Langkah 3B (misal `admin@elinboendbridal.com`).
   - **Password**: masukkan password admin Anda.
   - **Auto Confirm User**: centang `Yes` (agar bisa langsung login tanpa perlu verifikasi email).
4. Klik **Create user**.

---

## 5. Hubungkan ke Vercel (Produksi)
Agar website live langsung terhubung ke database server:

### A. Untuk Admin Panel (`admin.elinboendbridal.com`)
1. Buka dashboard Vercel → pilih project **`elindboendadmin`**.
2. Buka **Settings** → **Environment Variables**.
3. Tambahkan 2 variabel:
   - `VITE_SUPABASE_URL` = *[Project URL Supabase Anda]*
   - `VITE_SUPABASE_ANON_KEY` = *[anon key Supabase Anda]*
4. Pergi ke tab **Deployments** → klik titik tiga `...` pada deployment terbaru → pilih **Redeploy**.

### B. Untuk Storefront Website (`www.elinboendbridal.com`)
1. Buka dashboard Vercel → pilih project website utama Elinboend Bridal.
2. Buka **Settings** → **Environment Variables**.
3. Tambahkan 2 variabel yang sama:
   - `VITE_SUPABASE_URL` = *[Project URL Supabase Anda]*
   - `VITE_SUPABASE_ANON_KEY` = *[anon key Supabase Anda]*
4. Lakukan **Redeploy**.

---

## 6. Pengujian Lokal (.env)
Jika ingin menjalankan secara lokal di komputer:
1. Buat file `.env` di folder `d:\01_Projects\elinboendbridaladmin\.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   VITE_WHATSAPP_CONCIERGE=6287880111169
   ```
2. Buat file `.env` di folder `D:\01_Projects\Elinboendbridal\.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   VITE_WHATSAPP_CONCIERGE=6287880111169
   ```
3. Jalankan `npm run dev` pada kedua project. Pastikan masing-masing memakai URL dan public key dari project Supabase yang sama.

## 7. Uji Alur Admin → Database → Storefront
1. Login ke Admin Panel dengan email yang terdaftar di `admin_emails`.
2. Edit produk yang `is_live = true`, simpan, lalu pastikan notifikasi sukses muncul.
3. Di Supabase **Table Editor → products**, pastikan nilai berubah dan `updated_at` diperbarui.
4. Buka storefront di tab lain dan pastikan perubahan produk tampil. Perubahan pada item publik dikirim lewat Realtime; storefront juga memeriksa ulang tiap 30 detik saat tab aktif supaya perubahan status yang dibatasi RLS ikut tersinkron.
5. Uji artikel dengan mengedit artikel berstatus `published`. Artikel `draft` memang tidak ditampilkan ke publik.
6. Ulangi pada deployment Vercel setelah memasang environment variables di kedua project. Perubahan environment baru berlaku setelah redeploy.

Jika tabel berubah di Supabase tetapi storefront menampilkan data lama, periksa publikasi Realtime, public key, URL Supabase, dan log browser. Jangan menghapus kebijakan RLS untuk mengatasi masalah sinkronisasi.

## 8. Catatan Keamanan
Database password sempat tertulis di file contoh konfigurasi repository. Hapus juga dari riwayat Git jika repository pernah dipublikasikan, lalu reset password di **Supabase → Project Settings → Database**. Aplikasi admin dan storefront hanya perlu Project URL serta public / anon key; keduanya tidak perlu database password.

