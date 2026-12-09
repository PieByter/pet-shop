# PRD: Platform Pet Shop, Pet Hotel, dan Adopsi

**Versi:** 1.0 (Draft) | **Tanggal:** 8 Desember 2026 | **Status:** Untuk ditinjau

> Catatan: dokumen ini adalah draf awal berdasarkan asumsi umum. Bagian bertanda *\[Asumsi\]* perlu Anda sesuaikan dengan kondisi bisnis sebenarnya.

## 1. Ringkasan

Platform web untuk satu bisnis dengan tiga lini utama: (1) toko online kebutuhan hewan (makanan, aksesori, perlengkapan), (2) pet hotel untuk penitipan hewan dengan reservasi kamar dan laporan harian, dan (3) adopsi hewan dengan seleksi dan tindak lanjut adopter. Tahap berikutnya adalah pet cafe dengan reservasi kunjungan dan pemesanan menu dari meja. Platform ini juga menyediakan layanan grooming dan konsultasi dokter hewan, serta panel admin untuk mengelola produk, stok, pesanan, kamar, reservasi, proses adopsi, dan operasional cafe.

## 2. Latar Belakang dan Masalah

- Pemilik hewan sulit menemukan produk yang sesuai jenis, usia, dan kebutuhan hewannya di satu tempat.
- Toko fisik terbatas jam operasional dan jangkauan.
- Pemesanan grooming dan klinik masih manual (chat atau telepon), sering bentrok jadwal.
- Pemilik toko kesulitan memantau stok dan penjualan secara real-time.
- Penitipan hewan dan adopsi masih diatur lewat chat dan media sosial, tanpa data ketersediaan kamar, laporan harian untuk pemilik, atau seleksi adopter yang terdokumentasi.

## 3. Tujuan dan Metrik Keberhasilan

| Tujuan | Metrik | Target 6 bulan *\[Asumsi\]* |
| --- | --- | --- |
| Meningkatkan penjualan online | Jumlah transaksi per bulan | 500 transaksi/bulan |
| Pelanggan berulang | Repeat purchase rate | 30% |
| Mengurangi pembatalan | Cancellation rate | di bawah 5% |
| Kemudahan checkout | Conversion rate checkout | 3% |
| Efisiensi booking layanan | Booking via sistem | 80% dari total booking |
| Mengisi kamar pet hotel | Okupansi kamar rata-rata | 60% |
| Menyalurkan hewan ke rumah baru | Hewan teradopsi per bulan | 10 hewan/bulan |

## 4. Target Pengguna

**Persona 1: Pemilik hewan (pembeli).** Usia 20-45 tahun, memiliki kucing, anjing, atau hewan kecil. Ingin belanja cepat, harga jelas, pengiriman andal.

**Persona 2: Admin/pemilik toko.** Mengelola katalog, stok, pesanan, promo, dan jadwal layanan.

**Persona 3: Staf layanan (groomer/dokter hewan).** Melihat jadwal dan detail booking pelanggan.

**Persona 4: Calon adopter.** Usia 20-45 tahun, ingin mengadopsi kucing atau anjing. Membutuhkan informasi kesehatan hewan, proses pengajuan yang jelas, dan pendampingan setelah adopsi.

## 5. Ruang Lingkup

### Termasuk (per fase)

- Katalog produk dengan filter dan pencarian (Fase 1)
- Akun pengguna dan profil hewan peliharaan (Fase 1)
- Keranjang, checkout, pembayaran online, dan pengiriman (Fase 1)
- Panel admin untuk produk, stok, dan pesanan (Fase 1)
- Pet hotel: ketersediaan kamar, reservasi, pembayaran, dan laporan harian (Fase 2)
- Booking layanan grooming dan konsultasi (Fase 2)
- Adopsi: listing hewan, pengajuan, verifikasi, dan tindak lanjut (Fase 3)
- Pet cafe: menu, reservasi kunjungan, pesan dari meja lewat QR, dan event (Fase 4)
- Notifikasi pesanan, reservasi, booking, dan adopsi (bertahap sesuai fase)

### Tidak termasuk (fase berikutnya)

- Marketplace multi-penjual
- Jual-beli hewan hidup (adopsi tidak melibatkan jual-beli)
- Konsultasi video langsung
- Program loyalitas dan poin (Fase 5)
- Aplikasi mobile native (Fase 5; sebelum itu memakai web responsif)

## 6. Kebutuhan Fungsional

### 6.1 Autentikasi dan Akun

- Registrasi dan login dengan email/nomor HP dan OTP, serta login Google.
- Profil pengguna: nama, alamat (bisa lebih dari satu), nomor HP.
- **Profil hewan:** nama, jenis, ras, usia, berat, catatan alergi. Dipakai untuk rekomendasi produk.

### 6.2 Katalog Produk

- Kategori: makanan, camilan, pasir/litter, mainan, aksesori, kesehatan, perawatan.
- Filter: jenis hewan, merek, harga, usia hewan, rating.
- Pencarian dengan saran otomatis.
- Halaman detail: foto, deskripsi, varian (ukuran/rasa), stok, ulasan.
- Rekomendasi produk berdasarkan profil hewan.

### 6.3 Keranjang dan Checkout

- Tambah, ubah, dan hapus item di keranjang.
- Kode promo/voucher.
- Pilih alamat, kurir, dan metode pembayaran.
- Ringkasan biaya: subtotal, ongkir, diskon, total.

### 6.4 Pembayaran

- Transfer bank/virtual account, e-wallet (GoPay, OVO, DANA, ShopeePay), QRIS, kartu kredit, dan COD *\[Asumsi\]*.
- Integrasi payment gateway (misalnya Midtrans atau Xendit).
- Status pembayaran otomatis diperbarui lewat webhook.

### 6.5 Pengiriman

- Integrasi kurir (JNE, J&T, SiCepat, atau agregator seperti Biteship/RajaOngkir).
- Hitung ongkir berdasarkan berat dan alamat.
- Pelacakan resi di halaman pesanan.

### 6.6 Booking Layanan

- Pilih layanan (grooming, konsultasi dokter hewan, vaksinasi).
- Pilih tanggal, jam, dan staf berdasarkan ketersediaan.
- Konfirmasi, jadwal ulang, dan pembatalan.
- Pengingat otomatis via email/WhatsApp.

### 6.7 Pesanan dan Ulasan

- Riwayat pesanan, status (menunggu bayar, diproses, dikirim, selesai, batal), dan fitur beli lagi.
- Pengembalian/komplain untuk barang rusak atau salah.
- Ulasan dan rating setelah pesanan selesai.

### 6.8 Panel Admin

- CRUD produk, kategori, varian, dan harga.
- Manajemen stok dengan peringatan stok menipis.
- Manajemen pesanan: ubah status, cetak label, input resi.
- Manajemen promo dan voucher.
- Manajemen layanan, staf, dan jadwal.
- Manajemen pet hotel: tipe kamar, tarif, kalender ketersediaan, reservasi, check-in/check-out, dan laporan harian.
- Manajemen adopsi: listing hewan, antrean pengajuan, hasil verifikasi, dan status adopsi.
- Manajemen pet cafe: menu, slot kunjungan, antrean pesanan meja, dan event.
- Dasbor laporan: penjualan harian/bulanan, produk terlaris, pelanggan baru, okupansi hotel, jumlah adopsi, pendapatan cafe.
- Peran pengguna: Super Admin, Staf Gudang, Staf Layanan, Staf Hotel, Staf Adopsi, Staf Cafe.

### 6.9 Notifikasi

- Email dan WhatsApp untuk konfirmasi pesanan, pembayaran, pengiriman, dan booking.
- Notifikasi internal admin untuk pesanan baru dan stok menipis.

### 6.10 Pet Hotel (Fase 2)

- **Tipe kamar:** kucing, anjing kecil, anjing besar, dan kamar VIP, masing-masing dengan kapasitas, foto, fasilitas, dan tarif per malam.
- **Cek ketersediaan:** berdasarkan tanggal masuk, tanggal keluar, jenis hewan, dan ukuran. Sistem mencegah overbooking.
- **Add-on:** grooming, makanan khusus, pemberian obat, jam bermain, dan antar jemput.
- **Syarat penitipan:** unggah kartu vaksin, data kesehatan dan alergi, kontak darurat, serta persetujuan syarat dan ketentuan.
- **Reservasi dan pembayaran:** uang muka atau bayar penuh, dengan kebijakan pembatalan dan jadwal ulang yang jelas.
- **Check-in dan check-out:** staf mencatat kondisi hewan dan barang bawaan saat masuk dan keluar.
- **Laporan harian:** staf mengirim catatan, foto, atau video yang bisa dilihat pemilik di akun.
- **Tagihan akhir:** otomatis menghitung kelebihan hari dan add-on.
- **Ulasan:** pemilik menilai layanan setelah check-out.

### 6.11 Adopsi (Fase 3)

- **Listing hewan:** foto, nama, jenis, ras, usia, jenis kelamin, ukuran, status vaksin dan steril, temperamen, dan asal hewan.
- **Status:** Tersedia, Dalam proses, atau Teradopsi. Satu hewan hanya bisa disetujui untuk satu adopter.
- **Pencarian dan filter:** jenis hewan, usia, ukuran, jenis kelamin, dan lokasi. Pengguna bisa menyimpan hewan favorit.
- **Pengajuan adopsi:** formulir berisi data diri, tipe tempat tinggal, pengalaman memelihara, anggota keluarga, alasan adopsi, dan identitas.
- **Verifikasi:** admin meninjau pengajuan, melakukan wawancara atau kunjungan rumah, lalu menyetujui atau menolak dengan alasan.
- **Biaya adopsi:** opsional, untuk menutup biaya vaksin dan perawatan, dibayar lewat payment gateway.
- **Perjanjian adopsi:** persetujuan digital yang tersimpan di akun adopter.
- **Serah terima:** admin menandai hewan Teradopsi, dan data hewan otomatis masuk ke profil hewan adopter.
- **Tindak lanjut:** pengingat cek kondisi pada 1 minggu dan 1 bulan, serta voucher produk untuk adopter baru.
- **Moderasi:** hanya admin yang boleh membuat listing, dan tidak ada transaksi jual-beli hewan.

### 6.12 Pet Cafe (Fase 4)

- **Menu:** makanan dan minuman untuk pengunjung, serta camilan khusus hewan. Setiap item punya kategori, harga, foto, dan informasi alergen.
- **Reservasi kunjungan:** pilih tanggal, slot waktu, dan jumlah orang. Kapasitas per slot dibatasi, dengan biaya masuk (cover charge) opsional yang bisa dipotong dari pesanan.
- **Pesan dari meja:** QR code di setiap meja, pengunjung memesan dan membayar dari ponsel tanpa perlu membuat akun.
- **Antrean dapur:** barista dan dapur melihat pesanan masuk secara real-time, lalu menandai status Diproses dan Siap.
- **Aturan kunjungan:** persetujuan syarat (alergi, risiko cakaran/gigitan, batas usia anak) sebelum reservasi dikonfirmasi.
- **Kesejahteraan hewan:** batas jumlah pengunjung per sesi dan jadwal istirahat hewan penghuni.
- **Event:** kelas, hari adopsi, dan fun day dengan pendaftaran dan tiket. Hari adopsi tertaut ke listing adopsi.
- **Terhubung dengan lini lain:** voucher cafe untuk pelanggan toko, dan hewan adopsi bisa tampil sebagai penghuni atau tamu cafe.

## 7. Alur Pengguna Utama

**Pembelian produk:** Beranda → cari/filter produk → detail produk → keranjang → checkout → bayar → pelacakan → terima barang → ulasan.

**Booking grooming:** Pilih layanan → pilih hewan → pilih tanggal dan jam → konfirmasi → pengingat → layanan selesai → ulasan.

**Reservasi pet hotel:** Pilih tanggal dan hewan → pilih tipe kamar dan add-on → unggah kartu vaksin → bayar → check-in → terima laporan harian → check-out dan pelunasan → ulasan.

**Adopsi:** Telusuri listing → lihat detail hewan → ajukan adopsi → verifikasi admin dan wawancara → setujui → tanda tangan perjanjian → serah terima → tindak lanjut.

## 8. Kebutuhan Non-Fungsional

- **Performa:** halaman utama dimuat di bawah 3 detik pada koneksi 4G.
- **Keamanan:** HTTPS, password di-hash, perlindungan dari SQL injection/XSS/CSRF, tidak menyimpan data kartu (diserahkan ke payment gateway).
- **Ketersediaan:** uptime 99,5%.
- **Skalabilitas:** mampu menangani lonjakan trafik saat promo.
- **Responsif:** mobile-first, mendukung browser modern.
- **Kepatuhan:** memenuhi UU Perlindungan Data Pribadi (UU PDP).
- **SEO:** URL ramah SEO dan metadata produk.

## 9. Teknologi

Stack utama: Next.js untuk aplikasi web, Supabase (PostgreSQL) untuk data, auth, dan file, serta Vercel untuk hosting.

| Lapisan | Pilihan | Peran dalam proyek |
| --- | --- | --- |
| Frontend dan backend | Next.js (App Router), TypeScript, Tailwind CSS | Halaman toko, checkout, panel admin; Server Components untuk SEO katalog; Route Handlers dan Server Actions untuk API dan webhook |
| Database | Supabase (PostgreSQL) | Semua data pada bagian 10; Row Level Security (RLS) di setiap tabel; migrasi lewat Supabase CLI |
| Autentikasi | Supabase Auth | Login email/OTP dan Google; peran admin, staf gudang, staf layanan lewat tabel profil dan RLS |
| Penyimpanan file | Supabase Storage | Foto produk dan hewan adopsi, kartu vaksin, laporan harian pet hotel, bukti pengembalian; ditampilkan lewat next/image |
| Realtime | Supabase Realtime | Status pesanan dan notifikasi pesanan baru di panel admin, serta antrean pesanan cafe |
| Pembayaran | Midtrans atau Xendit | Webhook diterima Route Handler dan diverifikasi tanda tangannya |
| Pengiriman | Biteship atau RajaOngkir | Ongkir, pembuatan resi, pelacakan |
| Notifikasi | Resend (email), WhatsApp API | Konfirmasi pesanan dan pengingat booking |
| Tugas terjadwal | Vercel Cron atau Supabase Edge Functions | Pengingat booking dan check-in hotel, tindak lanjut adopsi, pembatalan pesanan yang tidak dibayar |
| Hosting | Vercel (aplikasi) dan Supabase Cloud (data) | Preview deployment untuk setiap pull request; dua proyek Supabase terpisah untuk staging dan production |

**Catatan teknis:**

- `service_role` key Supabase hanya dipakai di server (Route Handlers, Server Actions, Edge Functions) dan tidak pernah dikirim ke browser.
- RLS wajib aktif di semua tabel; pembeli hanya bisa membaca dan mengubah data miliknya, admin memakai kebijakan berbasis peran.
- Stok dikurangi lewat fungsi database (transaksi) agar tidak terjadi oversell saat pesanan bersamaan. Reservasi kamar pet hotel memakai exclusion constraint PostgreSQL pada rentang tanggal agar tidak terjadi overbooking.
- Vercel paket Hobby ditujukan untuk penggunaan non-komersial, jadi pertimbangkan paket Pro untuk produksi.

## 10. Model Data Utama

- **User** (id, nama, email, HP, peran)
- **Pet** (id, user\_id, nama, jenis, ras, usia, berat)
- **Address** (id, user\_id, alamat, kota, kode pos)
- **Category**, **Product**, **ProductVariant** (harga, stok, SKU)
- **Cart**, **CartItem**
- **Order**, **OrderItem**, **Payment**, **Shipment**
- **Service**, **Staff**, **Booking**
- **RoomType**, **Room**, **HotelBooking** (tanggal masuk/keluar, add-on, status), **DailyReport** (catatan, foto, video)
- **AdoptablePet** (data hewan, asal, status), **AdoptionApplication** (jawaban formulir, hasil verifikasi, status), **AdoptionAgreement**
- **MenuItem**, **CafeSlot**, **CafeReservation**, **CafeOrder** (meja, item, status), **Event**, **EventTicket**
- **Review**, **Voucher**

## 11. Rencana Rilis

| Fase | Cakupan | Estimasi |
| --- | --- | --- |
| Fase 0 | Riset, desain UI/UX, finalisasi PRD | 2-3 minggu |
| Fase 1 (MVP) | Toko online: katalog, akun dan profil hewan, checkout, pembayaran, pengiriman, admin dasar | 8-10 minggu |
| Fase 2 | Pet hotel (kamar, reservasi, laporan harian), booking grooming dan konsultasi, ulasan, voucher, notifikasi WhatsApp | 6-8 minggu |
| Fase 3 | Adopsi (listing, pengajuan, verifikasi, perjanjian, tindak lanjut) | 4-6 minggu |
| Fase 4 | Pet cafe (menu, reservasi kunjungan, pesan dari meja, antrean dapur, event) | 6-8 minggu |
| Fase 5 | Program loyalitas, rekomendasi lanjutan, langganan produk (auto-reorder), aplikasi mobile | Menyesuaikan |

## 12. Risiko dan Mitigasi

| Risiko | Mitigasi |
| --- | --- |
| Stok online tidak sinkron dengan toko fisik | Satu sumber data stok, update real-time |
| Barang rusak saat pengiriman (pakan, kaca akuarium) | Kemasan aman, kebijakan retur jelas |
| Produk kedaluwarsa | Pencatatan tanggal kedaluwarsa dan sistem FEFO |
| Booking bentrok | Validasi slot dan penguncian jadwal |
| Kegagalan integrasi pihak ketiga | Fallback dan logging webhook |
| Overbooking kamar pet hotel | Constraint database pada rentang tanggal, kapasitas per tipe kamar |
| Penyakit menular atau hewan sakit di pet hotel | Kartu vaksin wajib, area terpisah per jenis hewan, kontak darurat, kerja sama dokter hewan |
| Adopsi ke pihak yang tidak bertanggung jawab | Formulir dan verifikasi wajib, wawancara atau kunjungan, perjanjian adopsi, tindak lanjut berkala |
| Pengajuan adopsi menumpuk tanpa respons | Status dan batas waktu respons di panel admin, notifikasi ke pemohon |
| Hewan stres, cakaran, atau gigitan di pet cafe | Batas pengunjung per sesi, jadwal istirahat hewan, aturan perilaku, persetujuan syarat |
| Alergi dan kebersihan makanan di pet cafe | Informasi alergen di menu, pemisahan area makan dan area hewan, pemenuhan izin usaha dan higiene |

## 13. Pertanyaan Terbuka

1. Apakah toko sudah punya toko fisik dan stok yang harus disinkronkan?
2. Jenis hewan apa saja yang dilayani (kucing, anjing, ikan, burung, reptil)?
3. Apakah layanan grooming dan klinik disediakan sendiri atau bermitra?
4. Area pengiriman: lokal (kota tertentu) atau nasional?
5. Anggaran dan tim pengembang yang tersedia?
6. Apakah sudah ada brand, logo, dan data produk?
7. Pet hotel: berapa kamar, tipe apa saja, tarif per malam, dan apa syarat vaksin yang berlaku?
8. Adopsi: hewan berasal dari penampungan sendiri atau mitra, dan apakah ada biaya adopsi?
9. Mana yang didahulukan setelah toko online: pet hotel atau adopsi?
10. Pet cafe: apakah ada hewan penghuni cafe, atau pengunjung membawa hewan sendiri (atau keduanya)?
11. Pet cafe: satu lokasi dengan toko dan pet hotel, atau lokasi terpisah?

## 14. Kriteria Penerimaan

- Fase 1: pengguna dapat mendaftar, menambah profil hewan, memilih produk, dan menyelesaikan pembayaran.
- Fase 1: status pesanan berubah otomatis setelah pembayaran berhasil.
- Fase 1: admin dapat menambah produk, mengelola stok, dan memproses pesanan sampai resi.
- Fase 2: pemilik dapat mereservasi kamar pet hotel tanpa bentrok tanggal, dan staf dapat mengirim laporan harian.
- Fase 3: calon adopter dapat mengajukan adopsi, dan admin dapat memverifikasi serta menandai hewan Teradopsi.
- Fase 4: pengunjung dapat mereservasi slot dan memesan menu lewat QR meja, dan dapur melihat pesanan secara real-time.
- Seluruh alur utama berjalan baik di ponsel dan desktop.
- Tidak ada bug kritis pada pengujian UAT di setiap fase.
