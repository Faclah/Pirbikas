# KasKu — Starter aplikasi buku kas personal

KasKu adalah PWA responsif untuk web dan Android. Starter ini memakai Supabase Auth + PostgreSQL agar transaksi tersimpan di cloud per akun.

## Fitur yang sudah disiapkan
- UI responsif untuk HP dan komputer
- Daftar/masuk akun email dan password
- Tambah pemasukan dan pengeluaran
- Saldo, total pemasukan, total pengeluaran otomatis
- Riwayat, pencarian, dan hapus transaksi
- RLS database agar pengguna hanya dapat mengakses transaksinya sendiri
- PWA manifest dan service worker untuk instalasi dari browser

## Mengaktifkan cloud
1. Buat project di https://supabase.com/ (perlu akun).
2. Buka SQL Editor pada project, lalu jalankan isi `supabase-schema.sql`.
3. Buka Project Settings → API. Salin Project URL dan anon/public key.
4. Buka `app.js`, ganti:
   - `PASTE_SUPABASE_PROJECT_URL` dengan Project URL.
   - `PASTE_SUPABASE_ANON_KEY` dengan anon/public key.
5. Jangan pernah memasukkan `service_role` key ke aplikasi/browser.
6. Di Authentication → URL Configuration, atur Site URL dan Redirect URLs sesuai alamat hosting.
7. Deploy folder ini ke hosting HTTPS statis seperti Netlify, Vercel, atau Cloudflare Pages.

## Menjalankan lokal
Karena menggunakan ES modules, jalankan melalui server lokal (bukan membuka `index.html` langsung). Contoh:
`python -m http.server 8000`
Lalu buka `http://localhost:8000`. Untuk autentikasi Supabase, tambahkan URL lokal ke Redirect URLs saat pengujian.

## Instalasi di Android
Setelah di-deploy ke HTTPS, buka alamat website di Chrome Android → menu ⋮ → Install app / Add to Home screen. PWA ini dapat tampil seperti aplikasi. Untuk publikasi di Play Store, perlu tahap pembungkusan dan pengujian Android terpisah.

## Catatan penting
- Ini adalah starter implementasi, belum aplikasi cloud aktif sampai Supabase project dan kunci publik dikonfigurasi.
- Gunakan password unik. Aktifkan konfirmasi email pada Supabase.
- Sebelum dipakai untuk catatan penting, uji tambah/hapus transaksi dan pastikan data hanya terlihat pada akun yang benar.
