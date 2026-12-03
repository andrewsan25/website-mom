# Jurnal — Jadwal Harian & Catatan Editorial

Aplikasi web manajemen jadwal pribadi dan catatan editorial bergaya *Warm Linen & Deep Espresso* dengan persistensi penuh menggunakan **Supabase**.

## Fitur Utama

- **Home** — Ringkasan tanggal hari ini, jadwal mendatang 7 hari ke depan, tombol tambah cepat, serta sorotan artikel terbaru.
- **Artikel** — Ruang baca editorial bergaya *Soft Sand* dengan tipografi serif, modal baca, serta editor untuk menulis dan menghapus artikel.
- **Jadwal Kalender** — Kalender kustom bertema *Warm Linen & Soft Sand* (tanpa date/time picker bawaan browser yang putih), indikator titik *Brushed Bronze* pada tanggal berisi agenda, panel **Agenda Harian** kronologis, serta modal tambah/ubah jadwal dengan pemilih tanggal mini kustom, pemilih jam 24-jam (`Jam Mulai` – `Jam Berakhir`), validasi rentang waktu, kalkulasi durasi otomatis, dan label kategori (*Pribadi*, *Keluarga*, *Pekerjaan*, *Penting*).
- **Supabase Auth & Database** — Autentikasi email/kata sandi dengan Row Level Security (RLS) sehingga setiap pengguna hanya dapat mengakses jadwal dan artikel miliknya sendiri.

## Menjalankan Secara Lokal

1. **Instal dependensi:**
   ```bash
   npm install
   ```

2. **Siapkan environment variables:**
   Salin `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari **Supabase Dashboard → Project Settings → API**.
   > File `.env.local` sudah masuk dalam `.gitignore` agar kredensial tidak pernah ikut ter-commit ke GitHub.

3. **Jalankan skema database Supabase:**
   Buka **Supabase Dashboard → SQL Editor**, tempel seluruh isi [`supabase/schema.sql`](supabase/schema.sql), lalu klik **Run**.

4. **Jalankan development server:**
   ```bash
   npm run dev
   ```

## Skrip Tersedia

- `npm run dev` — Menjalankan server pengembangan Vite
- `npm run build` — Pengecekan TypeScript (`tsc -b`) dan build produksi Vite
- `npm run lint` — Pengecekan kode dengan `oxlint`
- `npm run preview` — Pratinjau hasil build produksi

## Persiapan Push ke GitHub

```bash
git init
git add .
git commit -m "Initial commit: Jurnal jadwal & artikel"
git branch -M main
git remote add origin https://github.com/andrewsan25/website-mom.git
git push -u origin main
```
