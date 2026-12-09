# Pawnesia — Platform Pet Shop, Pet Hotel, Adopsi & Pet Cafe

Implementasi web dari [PRD](PRD.md) menggunakan **Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Supabase (PostgreSQL, Auth, Storage, Realtime) + Vercel**.

Aplikasi mencakup alur inti seluruh fase PRD: toko online, akun & profil hewan, pet hotel, booking grooming/klinik, adopsi, pet cafe, panel admin berbasis peran, pembayaran (Midtrans atau mode demo), serta cron maintenance.

> **Mode demo:** tanpa environment Supabase, halaman publik dan panel admin tetap dapat dijelajahi memakai data contoh. Perubahan tidak disimpan dan checkout/login membutuhkan Supabase.

---

## 1. Fitur yang sudah tersedia

### Toko & akun
- Katalog dengan pencarian, filter jenis hewan, kategori, merek, usia, harga, rating, dan urutan.
- Detail produk, varian, stok, rating, ulasan pelanggan, dan rekomendasi terkait.
- Keranjang server-side (cookie aman, mendukung tamu) dan checkout dengan alamat tersimpan/baru.
- Voucher persen/nominal, perhitungan ongkir, dan ringkasan biaya.
- Pembayaran Midtrans Snap + webhook bertanda tangan; fallback **mode demo** untuk mencoba alur.
- COD didukung di data, tetapi tombol COD disembunyikan di checkout default.
- Riwayat pesanan, timeline status, resi, pembatalan otomatis (stok kembali), dan ulasan setelah pesanan selesai.
- Profil pengguna, banyak alamat, dan profil hewan (jenis, ras, usia, berat, alergi, catatan).

### Pet hotel
- Tipe kamar, unit kamar, tarif, fasilitas, dan ketersediaan.
- Pemesanan dengan validasi tanggal + **exclusion constraint PostgreSQL** untuk mencegah overbooking.
- Add-on grooming/makanan/obat/jam bermain/antar jemput.
- Unggah kartu vaksin (bucket privat) dan kontak darurat.
- Deposit 30% melalui pembayaran; check-in/out oleh staf.
- Laporan harian dengan foto yang dilihat pemilik di akun.
- Manajemen tipe kamar dan unit kamar di admin.

### Grooming, mandi, klinik & vaksin
- Landing layanan, pilih layanan/hewan/staf/tanggal/jam — termasuk paket **Mandi Kucing** dan **Mandi Anjing**.
- **Slot berkapasitas:** jumlah booking per slot dibatasi jumlah groomer aktif; sistem otomatis memilih groomer yang kosong.
- Validasi bentrok jadwal per staf, plus pencegahan dua hewan pada groomer yang sama.
- **Nomor antrean otomatis** per tanggal, estimasi mulai dan selesai, serta progress Menunggu → Dikerjakan → Selesai di akun pelanggan.
- **Papan antrean grooming admin** (`/admin/layanan/antrean`): lihat antrean per tanggal, mulai/selesaikan layanan, dan pantau estimasi.
- Daftar booking pengguna dan pembaruan status oleh admin.

### Adopsi
- Listing hewan dengan filter, detail, favorit, dan status (tersedia/dalam proses/teradopsi).
- Formulir pengajuan lengkap + unggah identitas ke bucket privat.
- Verifikasi admin: ditinjau, wawancara, disetujui/ditolak dengan catatan.
- Perjanjian adopsi digital (tanda tangan nama + IP + nomor perjanjian), biaya adopsi opsional via payment gateway/demo.
- Serah terima: hewan menjadi teradopsi, data otomatis masuk ke profil hewan adopter, follow-up 7 & 30 hari, pengingat cron.
- Moderasi: hanya admin yang dapat membuat listing; tidak ada jual-beli hewan.

### Pet cafe
- Menu makanan, minuman, dan camilan hewan dengan alergen.
- Reservasi slot kunjungan dengan kapasitas atomik (RPC + row lock).
- Pesan dari meja lewat QR (`/kafe/meja/M01`) tanpa akun; halaman status pesanan dengan token.
- Antrean dapur admin realtime (Supabase Realtime + polling fallback).
- Event ditampilkan dengan pendaftaran via WhatsApp (tiket online tersedia di skema, UI pembelian tiket belum diaktifkan).

### Panel admin & peran
- Peran: `super_admin`, `warehouse`, `service`, `hotel`, `adoption`, `cafe`, `customer`.
- Dashboard pendapatan 7 hari, pesanan terbaru, stok menipis, kedatangan hotel, pengajuan adopsi, antrean kafe.
- CRUD produk + varian/stok, upload gambar; kelola pesanan + resi + label cetak.
- Kelola booking layanan & staf, **papan antrean grooming dengan estimasi**, reservasi hotel + laporan harian, listing & pengajuan adopsi, menu/reservasi/antrean kafe, voucher.
- Pembatasan akses modul berdasarkan peran di server; RLS aktif di semua tabel.

### Non-fungsional
- Mobile-first responsif, aksesibilitas dasar (label, fokus, skip link).
- Metadata SEO, sitemap, robots, JSON-LD produk.
- Header keamanan dasar, service role hanya di server, RLS, storage bucket publik/privat.
- Halaman `not-found`, loading, dan banner mode demo.
- Cron harian Vercel untuk pembayaran kedaluwarsa, pengingat booking/check-in, dan follow-up adopsi.

---

## 2. Teknologi

| Bagian | Teknologi |
| --- | --- |
| Frontend/backend | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 |
| Database/Auth/Storage/Realtime | Supabase (PostgreSQL 17) |
| Pembayaran | Midtrans Snap; mode demo bila key kosong |
| Hosting | Vercel |
| Icons | lucide-react |
| Validasi | zod |

---

## 3. Menjalankan secara lokal

### Prasyarat
- Node.js 20.9+ (disarankan 22/24)
- Docker Desktop
- npm

### Langkah
```bash
npm install
npx supabase start
npx supabase db reset      # menjalankan migrasi + seed
```

Salin environment dari output `npx supabase status` (atau `npx supabase status -o env`) ke `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key dari status>
SUPABASE_SERVICE_ROLE_KEY=<service_role key dari status>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Lalu:
```bash
npm run dev
```

Buka:
- Aplikasi: http://localhost:3000
- Supabase Studio: http://127.0.0.1:54323
- Mailpit (email lokal): http://127.0.0.1:54324

### Jadikan diri admin
1. Daftar akun lewat `/daftar` (konfirmasi email dimatikan di config lokal).
2. Buka **SQL Editor** Supabase Studio, jalankan:

```sql
update public.profiles
set role = 'super_admin'
where id = (select id from auth.users where email = 'email-kamu@example.com');
```

Atau gunakan `scripts/promote-admin.sql`. Staff lain dapat memakai `warehouse`, `service`, `hotel`, `adoption`, atau `cafe`.

> Reset database: `npx supabase db reset`. Hentikan: `npx supabase stop`.

---

## 4. Deploy ke Supabase Cloud + Vercel

### Supabase
1. Buat project di [Supabase Dashboard](https://supabase.com/dashboard).
2. Jalankan migrasi:
   ```bash
   npx supabase link --project-ref <PROJECT_REF>
   npx supabase db push
   ```
   Alternatif: buka SQL Editor dan jalankan isi `supabase/migrations/20261209000100_init.sql`.
3. (Opsional) Isi data contoh dengan menjalankan `supabase/seed.sql` di SQL Editor.
4. Auth → URL Configuration:
   - Site URL: `https://domainmu.com`
   - Redirect URLs: `https://domainmu.com/auth/callback`, `https://domainmu.com/**`
5. Auth → Providers → aktifkan Google dan isi Client ID/Secret (opsional).
6. Storage: bucket `public-media` (publik) dan `documents` (privat) dibuat otomatis oleh migrasi.
7. Buat user admin: daftar lewat aplikasi, lalu jalankan `scripts/promote-admin.sql`.

### Vercel
1. Import repository, framework Next.js.
2. Tambahkan environment variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY      (atau SUPABASE_SECRET_KEY untuk key model baru)
   NEXT_PUBLIC_SITE_URL=https://domainmu.com
   NEXT_PUBLIC_SITE_NAME=Pawnesia
   MIDTRANS_SERVER_KEY        (opsional)
   NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
   MIDTRANS_IS_PRODUCTION=false
   CRON_SECRET=<string-random>
   ```
3. Deploy. `vercel.json` sudah berisi cron harian `/api/cron` pukul 18:00 UTC (01:00 WIB).
4. Untuk webhook Midtrans, atur Payment Notification URL:
   ```
   https://domainmu.com/api/webhooks/midtrans
   ```
5. Isi `MIDTRANS_SERVER_KEY` dan `MIDTRANS_IS_PRODUCTION=true` untuk produksi. Tanpa kunci, aplikasi otomatis memakai pembayaran demo.
6. **Catatan:** Vercel Hobby hanya untuk non-komersial. Gunakan Pro untuk produksi.

---

## 5. Variabel environment

| Variable | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | ya | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ya | Anon/publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | ya | Hanya server. Jangan pernah diekspos. |
| `SUPABASE_SECRET_KEY` | alternatif | Untuk project baru yang memakai secret key (`sb_secret_...`) alih-alih service role JWT. |
| `NEXT_PUBLIC_SITE_URL` | ya | URL publik untuk OAuth callback & metadata |
| `NEXT_PUBLIC_SITE_NAME` | tidak | Default `Pawnesia` |
| `MIDTRANS_SERVER_KEY` | tidak | Jika kosong → pembayaran demo |
| `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` | tidak | Untuk Snap.js di masa depan |
| `MIDTRANS_IS_PRODUCTION` | tidak | `true` untuk produksi Midtrans |
| `CRON_SECRET` | disarankan | Bearer token untuk `/api/cron` |
| `RESEND_API_KEY` | belum dipakai | Placeholder untuk email transaksional |
| `WHATSAPP_API_*` | belum dipakai | Placeholder untuk WhatsApp API |

---

## 6. Model data & aturan penting

Migrasi membuat skema lengkap dari PRD bagian 10:

- `profiles`, `pets`, `addresses`
- `categories`, `products`, `product_variants`
- `carts`, `cart_items`
- `orders`, `order_items`, `payments`, `shipments`, `vouchers`, `voucher_redemptions`
- `services`, `staff`, `service_bookings`
- `room_types`, `rooms`, `hotel_bookings`, `daily_reports`
- `adoptable_pets`, `adoption_favorites`, `adoption_applications`, `adoption_agreements`, `adoption_followups`
- `menu_items`, `cafe_tables`, `cafe_slots`, `cafe_reservations`, `cafe_orders`, `cafe_order_items`
- `events`, `event_tickets`
- `reviews`, `notifications`, `webhook_logs`

Fungsi PostgreSQL penting:
- `create_order(...)` — transaksi: validasi stok, kurangi stok, voucher, order, payment, notifikasi, kosongkan keranjang.
- `cancel_order(...)` — batalkan order, kembalikan stok, batalkan voucher.
- `reserve_cafe_slot(...)` — lock slot dan cek kapasitas.
- `complete_adoption(...)` — tandai adopsi selesai, buat profil hewan adopter, tolak pengajuan lain, buat follow-up.
- `prepare_service_booking` / `resequence_grooming_queue(...)` — estimasi layanan dan nomor antrean grooming per tanggal.
- Trigger rating produk, profil otomatis saat signup, notifikasi stok menipis, dan exclusion constraint kamar hotel.

RLS aktif di seluruh tabel. Kebijakan publik hanya untuk katalog/listing; data pesanan, identitas, dokumen, dan operasional hanya untuk pemilik atau staf yang berwenang. Semua mutasi sensitif (checkout, admin, adopsi, upload) dijalankan di server dengan validasi peran.

---

## 7. Struktur proyek singkat

```
app/
  (auth)/                  # masuk & daftar
  akun/                    # portal pelanggan
  admin/                   # panel staf (layout + guard)
  adopsi/ hotel/ layanan/ kafe/ produk/ keranjang/ checkout/ ...
  actions/                 # server actions per domain
  api/webhooks/midtrans/   # webhook pembayaran
  api/cron/                # tugas terjadwal
  auth/callback/           # OAuth/magic link callback
components/                # UI, katalog, akun, admin, auth
lib/
  data/                    # query Supabase + fallback demo
  supabase/                # client server/browser/admin
  payments.ts storage.ts auth.ts constants.ts types.ts ...
supabase/
  migrations/              # skema + RLS + fungsi + bucket
  seed.sql                 # data contoh
  config.jsonc
scripts/promote-admin.sql
proxy.ts                   # refresh sesi Supabase (Next 16 Proxy)
vercel.json                # cron
```

---

## 8. Akun, pembayaran, dan mode demo

- Login: email + kata sandi, tautan email (OTP/magic link), dan Google OAuth.
- Tanpa env Supabase, halaman `masuk` menampilkan pemberitahuan mode demo.
- Tanpa `MIDTRANS_SERVER_KEY`, halaman pembayaran menampilkan tombol **“Simulasikan pembayaran berhasil”**. Ini hanya untuk demo; jangan aktifkan mode ini di bisnis nyata.
- Webhook Midtrans memverifikasi signature SHA-512, nominal, dan idempotensi.
- Kartu tidak pernah disimpan di aplikasi.

---

## 9. Yang masih berupa batasan / langkah lanjutan

Beberapa integrasi PRD sudah disiapkan tetapi membutuhkan kredensial/vendor:

- **Biteship/RajaOngkir**: saat ini ongkir memakai tarifikasi datar (`SHIPPING_BASE`, `SHIPPING_PER_KG`, gratis di atas Rp300.000). Adapter dapat ditambahkan di checkout tanpa mengubah UI.
- **Email/WhatsApp transaksional**: notifikasi in-app + data notifikasi sudah berjalan. Adapter Resend/WhatsApp API belum dikirim otomatis; env disediakan.
- **Tiket event online**: skema `events` dan `event_tickets` siap, tetapi UI pembelian tiket belum dibuat; pendaftaran diarahkan ke WhatsApp.
- **Pembayaran layanan**: dibayar di lokasi; booking langsung terkonfirmasi.
- **COD**: logika data mendukung, opsi disembunyikan di checkout default.
- **Rekomendasi berbasis profil hewan**: profil sudah dikumpulkan; mesin rekomendasi personal belum diaktifkan (katalog memakai rating/featured).
- **Program loyalitas/poin & aplikasi mobile**: fase 5, belum termasuk.

---

## 10. Perintah berguna

```bash
npm run dev          # development
npm run build        # production build
npm run typecheck    # TypeScript
npx supabase start   # jalankan stack lokal
npx supabase db reset
npx supabase db lint
npx supabase db push # dorong migrasi ke project tertaut
```

---

Dibuat dengan ❤️ untuk hewan dan manusia yang menyayanginya.
