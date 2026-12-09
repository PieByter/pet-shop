-- ============================================================================
-- Pawnesia · Seed data contoh
-- Dijalankan otomatis oleh `supabase db reset` (config seed enabled).
-- ============================================================================

begin;

insert into public.categories (id, slug, name, description, emoji, sort_order) values
  ('11111111-1111-4111-8111-000000000001', 'makanan', 'Makanan', 'Pakan lengkap bergizi untuk setiap tahap usia.', '🍖', 1),
  ('11111111-1111-4111-8111-000000000002', 'camilan', 'Camilan', 'Reward kecil untuk momen manis bersama.', '🦴', 2),
  ('11111111-1111-4111-8111-000000000003', 'pasir-litter', 'Pasir & Litter', 'Pasir wangi, clumping, dan ramah lingkungan.', '🪣', 3),
  ('11111111-1111-4111-8111-000000000004', 'mainan', 'Mainan', 'Stimulasi fisik dan mental untuk sahabat berbulu.', '🧶', 4),
  ('11111111-1111-4111-8111-000000000005', 'aksesori', 'Aksesori', 'Kalung, harness, tempat makan, dan lainnya.', '🎀', 5),
  ('11111111-1111-4111-8111-000000000006', 'kesehatan', 'Kesehatan', 'Vitamin, suplemen, dan perawatan preventif.', '💊', 6),
  ('11111111-1111-4111-8111-000000000007', 'perawatan', 'Perawatan', 'Shampoo, sikat, dan kebutuhan grooming harian.', '🛁', 7)
on conflict (id) do nothing;

insert into public.products (
  id, slug, category_id, name, brand, description, species, age_group,
  base_price, weight_grams, rating, review_count, is_featured, image_url
) values
  ('22222222-2222-4222-8222-000000000001', 'whiskas-adult-tuna', '11111111-1111-4111-8111-000000000001',
   'Whiskas Adult Tuna', 'Whiskas',
   'Makanan kering lengkap untuk kucing dewasa dengan protein tuna pilihan. Membantu menjaga otot, kulit, dan bulu tetap sehat. Tekstur renyah membantu mengurangi penumpukan plak.',
   array['kucing'], 'dewasa', 89000, 1200, 4.8, 214, true, null),
  ('22222222-2222-4222-8222-000000000002', 'royal-canin-kitten', '11111111-1111-4111-8111-000000000001',
   'Royal Canin Kitten', 'Royal Canin',
   'Formula khusus anak kucing hingga 12 bulan untuk mendukung daya tahan tubuh, pertumbuhan, dan kesehatan pencernaan. Kibble kecil memudahkan anak kucing mengunyah.',
   array['kucing'], 'anak', 289000, 2000, 4.9, 168, true, null),
  ('22222222-2222-4222-8222-000000000003', 'pedigree-adult-beef', '11111111-1111-4111-8111-000000000001',
   'Pedigree Adult Beef', 'Pedigree',
   'Pakan kering anjing dewasa rasa sapi dengan omega 6 dan zinc untuk kulit sehat serta bulu berkilau. Dilengkapi serat untuk pencernaan yang lancar.',
   array['anjing'], 'dewasa', 76000, 1500, 4.7, 143, true, null),
  ('22222222-2222-4222-8222-000000000004', 'cat-choize-salmon', '11111111-1111-4111-8111-000000000001',
   'Cat Choize Salmon', 'Cat Choize',
   'Makanan kering ekonomis dengan salmon asli untuk kucing dewasa. Cocok untuk kebutuhan harian dengan kandungan protein dan lemak seimbang.',
   array['kucing'], 'dewasa', 155000, 7000, 4.6, 302, false, null),
  ('22222222-2222-4222-8222-000000000005', 'pasir-bentonit-lavender', '11111111-1111-4111-8111-000000000003',
   'Pasir Bentonit Lavender', 'Nyanpasu',
   'Pasir bentonit clumping cepat dengan aroma lavender lembut. Mengunci bau lebih lama, minim debu, dan mudah dibersihkan.',
   array['kucing'], null, 55000, 4500, 4.7, 189, true, null),
  ('22222222-2222-4222-8222-000000000006', 'pasir-tofu-charcoal', '11111111-1111-4111-8111-000000000003',
   'Pasir Tofu Charcoal', 'Meow Fresh',
   'Pasir tofu ramah lingkungan dengan arang aktif untuk menyerap bau. Rendah debu, aman jika tidak sengaja tertelan, dan bisa dibuang ke toilet.',
   array['kucing'], null, 65000, 2700, 4.5, 96, false, null),
  ('22222222-2222-4222-8222-000000000007', 'bola-bulu-interaktif', '11111111-1111-4111-8111-000000000004',
   'Bola Bulu Interaktif', 'PawPlay',
   'Bola bulu ringan dengan lonceng kecil di dalamnya. Merangsang insting berburu dan menjaga kucing tetap aktif di dalam ruangan.',
   array['kucing'], 'anak', 25000, 100, 4.6, 77, false, null),
  ('22222222-2222-4222-8222-000000000008', 'tongkat-bulu-pancing', '11111111-1111-4111-8111-000000000004',
   'Tongkat Bulu Pancing', 'PawPlay',
   'Mainan pancing dengan bulu natural dan lonceng. Sempurna untuk quality time antara kamu dan kucing kesayangan.',
   array['kucing'], null, 35000, 150, 4.8, 54, false, null),
  ('22222222-2222-4222-8222-000000000009', 'harness-anjing-explorer', '11111111-1111-4111-8111-000000000005',
   'Harness Anjing Explorer', 'TrailPaws',
   'Harness ajustable dengan bantalan lembut, mengurangi tarikan di leher. Dilengkapi pengait logam kuat dan reflective strip untuk jalan malam.',
   array['anjing'], null, 129000, 300, 4.7, 62, false, null),
  ('22222222-2222-4222-8222-000000000010', 'shampoo-anti-kutu', '11111111-1111-4111-8111-000000000007',
   'Shampoo Anti Kutu', 'VetCare',
   'Shampoo lembut dengan ekstrak neem untuk membantu mengusir kutu dan menjaga kulit tetap tenang. pH seimbang, aman untuk pemakaian rutin.',
   array['kucing','anjing'], null, 65000, 500, 4.5, 88, false, null),
  ('22222222-2222-4222-8222-000000000011', 'vitamin-bulu-kulit', '11111111-1111-4111-8111-000000000006',
   'Vitamin Bulu & Kulit', 'VetCare',
   'Suplemen minyak ikan salmon dengan omega 3 & 6 untuk bulu lebih berkilau dan kulit sehat. Tetes mudah dicampur ke makanan.',
   array['kucing','anjing'], 'dewasa', 95000, 100, 4.8, 121, true, null),
  ('22222222-2222-4222-8222-000000000012', 'creamy-treats-tuna', '11111111-1111-4111-8111-000000000002',
   'Creamy Treats Tuna', 'KitCat',
   'Camilan krim lembut rasa tuna yang disukai kucing. Praktis untuk reward, bonding, atau mencampur obat.',
   array['kucing'], null, 18000, 60, 4.9, 412, true, null),
  ('22222222-2222-4222-8222-000000000013', 'pakan-hamster-premium', '11111111-1111-4111-8111-000000000001',
   'Pakan Hamster Premium', 'Little Paws',
   'Campuran biji-bijian, kacang, dan sayuran kering untuk hamster dan hewan kecil. Nutrisi lengkap untuk energi harian.',
   array['hewan_kecil'], null, 45000, 500, 4.4, 38, false, null),
  ('22222222-2222-4222-8222-000000000014', 'aquarium-starter-kit', '11111111-1111-4111-8111-000000000005',
   'Aquarium Starter Kit', 'BlueFin',
   'Set akuarium 30 cm lengkap dengan filter, lampu LED, dan pompa udara. Siap pakai untuk pemula yang ingin memelihara ikan hias.',
   array['ikan'], null, 329000, 4500, 4.3, 24, false, null)
on conflict (id) do nothing;

insert into public.product_variants (id, product_id, name, sku, price, stock, weight_grams) values
  ('33333333-3333-4333-8333-000000000001', '22222222-2222-4222-8222-000000000001', '1,2 kg', 'WHS-TUNA-12', 89000, 32, 1200),
  ('33333333-3333-4333-8333-000000000002', '22222222-2222-4222-8222-000000000001', '3 kg', 'WHS-TUNA-30', 199000, 14, 3000),
  ('33333333-3333-4333-8333-000000000003', '22222222-2222-4222-8222-000000000002', '2 kg', 'RC-KIT-20', 289000, 21, 2000),
  ('33333333-3333-4333-8333-000000000004', '22222222-2222-4222-8222-000000000002', '4 kg', 'RC-KIT-40', 539000, 6, 4000),
  ('33333333-3333-4333-8333-000000000005', '22222222-2222-4222-8222-000000000003', '1,5 kg', 'PDG-BEEF-15', 76000, 27, 1500),
  ('33333333-3333-4333-8333-000000000006', '22222222-2222-4222-8222-000000000003', '3 kg', 'PDG-BEEF-30', 139000, 10, 3000),
  ('33333333-3333-4333-8333-000000000007', '22222222-2222-4222-8222-000000000004', '7 kg', 'CTZ-SLM-70', 155000, 18, 7000),
  ('33333333-3333-4333-8333-000000000008', '22222222-2222-4222-8222-000000000005', '10 L', 'NYN-LAV-10', 55000, 40, 4500),
  ('33333333-3333-4333-8333-000000000009', '22222222-2222-4222-8222-000000000005', '20 L', 'NYN-LAV-20', 99000, 22, 9000),
  ('33333333-3333-4333-8333-000000000010', '22222222-2222-4222-8222-000000000006', '6 L', 'MF-TOFU-06', 65000, 34, 2700),
  ('33333333-3333-4333-8333-000000000011', '22222222-2222-4222-8222-000000000007', 'Merah', 'PWP-BALL-RED', 25000, 50, 100),
  ('33333333-3333-4333-8333-000000000012', '22222222-2222-4222-8222-000000000007', 'Biru', 'PWP-BALL-BLU', 25000, 46, 100),
  ('33333333-3333-4333-8333-000000000013', '22222222-2222-4222-8222-000000000007', 'Kuning', 'PWP-BALL-YLW', 25000, 38, 100),
  ('33333333-3333-4333-8333-000000000014', '22222222-2222-4222-8222-000000000008', 'Standar', 'PWP-WAND-STD', 35000, 41, 150),
  ('33333333-3333-4333-8333-000000000015', '22222222-2222-4222-8222-000000000009', 'S', 'TP-HRN-S', 129000, 12, 260),
  ('33333333-3333-4333-8333-000000000016', '22222222-2222-4222-8222-000000000009', 'M', 'TP-HRN-M', 129000, 16, 300),
  ('33333333-3333-4333-8333-000000000017', '22222222-2222-4222-8222-000000000009', 'L', 'TP-HRN-L', 139000, 9, 340),
  ('33333333-3333-4333-8333-000000000018', '22222222-2222-4222-8222-000000000010', '250 ml', 'VC-SHP-250', 65000, 25, 500),
  ('33333333-3333-4333-8333-000000000019', '22222222-2222-4222-8222-000000000011', '60 ml', 'VC-OMEGA-60', 95000, 19, 100),
  ('33333333-3333-4333-8333-000000000020', '22222222-2222-4222-8222-000000000012', 'Tuna', 'KC-CRM-TUNA', 18000, 80, 60),
  ('33333333-3333-4333-8333-000000000021', '22222222-2222-4222-8222-000000000012', 'Salmon', 'KC-CRM-SLMN', 18000, 75, 60),
  ('33333333-3333-4333-8333-000000000022', '22222222-2222-4222-8222-000000000012', 'Ayam', 'KC-CRM-CHCK', 18000, 68, 60),
  ('33333333-3333-4333-8333-000000000023', '22222222-2222-4222-8222-000000000013', '500 g', 'LP-HAM-500', 45000, 30, 500),
  ('33333333-3333-4333-8333-000000000024', '22222222-2222-4222-8222-000000000014', '30 cm', 'BF-AQ-30', 329000, 5, 4500)
on conflict (id) do nothing;

insert into public.services (id, slug, name, description, category, price, duration_minutes, species) values
  ('44444444-4444-4444-8444-000000000001', 'grooming-kucing', 'Grooming Kucing',
   'Mandi, blow dry, sikat, potong kuku, bersihkan telinga, dan parfum lembut. Ditangani groomer berpengalaman.',
   'grooming', 125000, 60, array['kucing']),
  ('44444444-4444-4444-8444-000000000002', 'grooming-anjing', 'Grooming Anjing',
   'Perawatan lengkap sesuai ukuran dan jenis bulu anjing. Termasuk mandi, trimming, dan pemeriksaan kulit ringan.',
   'grooming', 175000, 90, array['anjing']),
  ('44444444-4444-4444-8444-000000000003', 'konsultasi-dokter', 'Konsultasi Dokter Hewan',
   'Pemeriksaan umum dan konsultasi kesehatan oleh dokter hewan mitra. Termasuk catatan rekomendasi perawatan.',
   'klinik', 150000, 30, array['kucing','anjing','hewan_kecil']),
  ('44444444-4444-4444-8444-000000000004', 'vaksinasi-lengkap', 'Vaksinasi Lengkap',
   'Vaksin inti sesuai usia dan kondisi hewan, termasuk pemeriksaan singkat sebelum vaksin dan buku vaksin digital.',
   'vaksin', 250000, 30, array['kucing','anjing']),
  ('44444444-4444-4444-8444-000000000005', 'mandi-kucing', 'Mandi Kucing',
   'Mandi cepat dengan shampoo lembut, blow dry, dan parfum. Cocok untuk perawatan rutin tanpa grooming penuh.',
   'grooming', 75000, 30, array['kucing']),
  ('44444444-4444-4444-8444-000000000006', 'mandi-anjing', 'Mandi Anjing',
   'Mandi dan pengeringan untuk anjing, termasuk pembersihan telinga ringan. Pilih add-on grooming jika diperlukan.',
   'grooming', 95000, 45, array['anjing'])
on conflict (id) do nothing;

insert into public.staff (id, name, role_title, bio) values
  ('55555555-5555-4555-8555-000000000001', 'Dina Larasati', 'Senior Groomer', '8 tahun menangani kucing dan anjing dengan pendekatan rendah stres.'),
  ('55555555-5555-4555-8555-000000000002', 'drh. Bima Prakoso', 'Dokter Hewan', 'Fokus pada kesehatan preventif, nutrisi, dan dermatologi.'),
  ('55555555-5555-4555-8555-000000000003', 'Raka Mahendra', 'Groomer', 'Spesialis penanganan anjing berbulu tebal dan senior pet.')
on conflict (id) do nothing;

insert into public.room_types (
  id, slug, name, description, species, size_label, capacity, price_per_night, facilities
) values
  ('66666666-6666-4666-8666-000000000001', 'cat-suite', 'Cat Suite',
   'Kamar nyaman khusus kucing dengan rak bertingkat, jendela kecil, dan area bermain terpisah.',
   'kucing', 'Nyaman untuk 1 ekor', 2, 175000,
   array['AC & kamera 24 jam','Rak bertingkat','Litter box pribadi','1x main harian','Laporan harian']),
  ('66666666-6666-4666-8666-000000000002', 'small-dog-room', 'Small Dog Room',
   'Kamar lapang untuk anjing kecil dengan tempat tidur empuk dan waktu jalan pagi-sore.',
   'anjing', 'Anjing < 10 kg', 1, 225000,
   array['AC & kamera 24 jam','Tempat tidur ortopedik','2x jalan harian','Laporan harian']),
  ('66666666-6666-4666-8666-000000000003', 'large-dog-suite', 'Large Dog Suite',
   'Suite luas untuk anjing besar dengan area dalam dan taman pribadi berpagar.',
   'anjing', 'Anjing > 10 kg', 1, 325000,
   array['Kamar + taman pribadi','Kamera 24 jam','3x jalan harian','Kotak pasir/rumput','Laporan harian']),
  ('66666666-6666-4666-8666-000000000004', 'vip-suite', 'VIP Suite',
   'Kamar terbesar dengan ruang bermain pribadi, sofa, dan sesi grooming ringan sebelum pulang.',
   'kucing', 'Kucing & hewan kecil', 2, 450000,
   array['Kamar + playpen pribadi','Kamera & monitoring suhu','Sesi main 2x','Grooming ringan','Video update harian'])
on conflict (id) do nothing;

insert into public.rooms (id, room_type_id, code) values
  ('77777777-7777-4777-8777-000000000001', '66666666-6666-4666-8666-000000000001', 'CAT-01'),
  ('77777777-7777-4777-8777-000000000002', '66666666-6666-4666-8666-000000000001', 'CAT-02'),
  ('77777777-7777-4777-8777-000000000003', '66666666-6666-4666-8666-000000000001', 'CAT-03'),
  ('77777777-7777-4777-8777-000000000004', '66666666-6666-4666-8666-000000000002', 'SDOG-01'),
  ('77777777-7777-4777-8777-000000000005', '66666666-6666-4666-8666-000000000002', 'SDOG-02'),
  ('77777777-7777-4777-8777-000000000006', '66666666-6666-4666-8666-000000000003', 'LDOG-01'),
  ('77777777-7777-4777-8777-000000000007', '66666666-6666-4666-8666-000000000003', 'LDOG-02'),
  ('77777777-7777-4777-8777-000000000008', '66666666-6666-4666-8666-000000000004', 'VIP-01')
on conflict (id) do nothing;

insert into public.adoptable_pets (
  id, slug, name, species, breed, age_months, sex, size, vaccinated, sterilized,
  temperament, origin, description, city, adoption_fee, is_featured, status
) values
  ('88888888-8888-4888-8888-000000000001', 'mochi', 'Mochi', 'kucing', 'Domestic Shorthair', 14, 'betina', 'kecil', true, true,
   'Tenang, manja, suka dielus', 'Rescue Kebayoran',
   'Mochi ditemukan di area pasar dan sudah dirawat penuh di klinik mitra. Ia sangat tenang, sudah litter trained, dan mencari rumah yang sabar. Cocok untuk apartemen dan keluarga tanpa anak kecil.',
   'Jakarta Selatan', 0, true, 'available'),
  ('88888888-8888-4888-8888-000000000002', 'bobi', 'Bobi', 'anjing', 'Mix Terrier', 8, 'jantan', 'sedang', true, false,
   'Energik, ramah, suka bermain', 'Rescue Depok',
   'Bobi adalah anak anjing yang ceria dan sangat suka bermain bola. Ia butuh keluarga aktif yang bisa memberi jalan pagi dan latihan dasar. Sudah mulai belajar duduk dan tidak menarik tali.',
   'Depok', 250000, true, 'available'),
  ('88888888-8888-4888-8888-000000000003', 'luna', 'Luna', 'kucing', 'Persian Mix', 36, 'betina', 'kecil', true, true,
   'Pemalu, lembut, butuh adaptasi', 'Penyerahan pemilik',
   'Luna adalah kucing dewasa yang lebih suka suasana tenang. Ia butuh waktu untuk percaya, tetapi setelah nyaman akan tidur di dekatmu. Perawatan bulu rutin diperlukan.',
   'Jakarta Selatan', 0, true, 'in_process'),
  ('88888888-8888-4888-8888-000000000004', 'chiko', 'Chiko', 'anjing', 'Shih Tzu', 48, 'jantan', 'kecil', true, true,
   'Kalem, ramah anak', 'Rescue Bintaro',
   'Chiko sudah terbiasa tinggal di dalam rumah dan sangat ramah dengan anak-anak. Ia mencari keluarga yang bisa rutin grooming dan menemaninya jalan santai.',
   'Tangerang Selatan', 150000, false, 'available'),
  ('88888888-8888-4888-8888-000000000005', 'kuri', 'Kuri', 'kucing', 'Domestic Shorthair', 6, 'jantan', 'kecil', false, false,
   'Aktif, penasaran, suka main', 'Rescue Tebet',
   'Kuri masih anak kucing dan sedang menjalani vaksinasi awal. Ia sangat aktif dan cocok dengan keluarga yang bisa menemaninya bermain. Adopsi bisa dilakukan setelah vaksin kedua.',
   'Jakarta Selatan', 0, false, 'available'),
  ('88888888-8888-4888-8888-000000000006', 'oreo', 'Oreo', 'kucing', 'Domestic Shorthair', 24, 'jantan', 'sedang', true, true,
   'Sosial, suka kucing lain', 'Rescue Pasar Minggu',
   'Oreo sudah diadopsi oleh keluarga di Bandung dan kini tinggal bersama dua kucing lainnya. Ceritanya menjadi pengingat bahwa adopsi bisa mengubah hidup.',
   'Bandung', 0, false, 'adopted')
on conflict (id) do nothing;

insert into public.menu_items (
  id, slug, name, description, category, price, allergens, is_featured
) values
  ('99999999-9999-4999-8999-000000000001', 'kopi-susu-pawnesia', 'Kopi Susu Pawnesia',
   'Espresso lokal dengan susu segar dan gula aren. Signature kami.', 'minuman', 32000, array['susu'], true),
  ('99999999-9999-4999-8999-000000000002', 'matcha-latte', 'Matcha Latte',
   'Matcha upacara dengan susu oat, ringan dan tidak terlalu manis.', 'minuman', 38000, array['susu'], false),
  ('99999999-9999-4999-8999-000000000003', 'croissant-butter', 'Croissant Butter',
   'Croissant renyah dengan butter premium, dipanggang setiap pagi.', 'makanan', 28000, array['gluten','susu','telur'], true),
  ('99999999-9999-4999-8999-000000000004', 'nasi-ayam-kemangi', 'Nasi Ayam Kemangi',
   'Ayam panggang kemangi, nasi hangat, dan sambal matah ringan.', 'makanan', 55000, array['gluten'], false),
  ('99999999-9999-4999-8999-000000000005', 'pasta-creamy-mushroom', 'Pasta Creamy Mushroom',
   'Fettuccine dengan jamur tumis, krim, dan parmesan.', 'makanan', 58000, array['gluten','susu'], false),
  ('99999999-9999-4999-8999-000000000006', 'cat-cupcake', 'Cat Cupcake (Kucing)',
   'Cupcake kukus ayam & labu untuk kucing. Tanpa gula dan pengawet.', 'camilan_hewan', 25000, array['ayam'], true),
  ('99999999-9999-4999-8999-000000000007', 'doggy-ice-cream', 'Doggy Ice Cream (Anjing)',
   'Es krim yogurt beku dengan pisang, aman untuk anjing.', 'camilan_hewan', 28000, array['susu'], false),
  ('99999999-9999-4999-8999-000000000008', 'chicken-broth', 'Chicken Broth',
   'Kaldu ayam hangat tanpa garam untuk kucing dan anjing.', 'camilan_hewan', 20000, '{}', false),
  ('99999999-9999-4999-8999-000000000009', 'es-teh-lemon', 'Es Teh Lemon',
   'Teh hitam dingin dengan lemon segar, sedikit madu.', 'minuman', 24000, '{}', false)
on conflict (id) do nothing;

insert into public.cafe_tables (id, code, name, seats) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-000000000001', 'M01', 'Meja 01 · Jendela', 2),
  ('aaaaaaaa-aaaa-4aaa-8aaa-000000000002', 'M02', 'Meja 02 · Taman', 4),
  ('aaaaaaaa-aaaa-4aaa-8aaa-000000000003', 'M03', 'Meja 03 · Community', 4),
  ('aaaaaaaa-aaaa-4aaa-8aaa-000000000004', 'M04', 'Meja 04 · Sofa', 2),
  ('aaaaaaaa-aaaa-4aaa-8aaa-000000000005', 'M05', 'Meja 05 · Bar', 2),
  ('aaaaaaaa-aaaa-4aaa-8aaa-000000000006', 'M06', 'Meja 06 · Outdoor', 4)
on conflict (id) do nothing;

insert into public.cafe_slots (date, start_time, end_time, capacity)
select
  (current_date + offset_days)::date,
  slot_time::time,
  (slot_time::time + interval '2 hours')::time,
  24
from generate_series(0, 13) as offset_days
cross join (values ('10:00'), ('13:00'), ('16:00'), ('19:00')) as times(slot_time)
on conflict (date, start_time) do nothing;

insert into public.vouchers (
  id, code, description, discount_type, discount_value, min_spend, max_discount, usage_limit, is_active
) values
  ('bbbbbbbb-bbbb-4bbb-8bbb-000000000001', 'HEMAT10', 'Diskon 10% untuk belanja min. Rp100.000', 'percent', 10, 100000, 50000, 500, true),
  ('bbbbbbbb-bbbb-4bbb-8bbb-000000000002', 'PAW50', 'Potongan Rp50.000 untuk belanja min. Rp400.000', 'fixed', 50000, 400000, null, 100, true),
  ('bbbbbbbb-bbbb-4bbb-8bbb-000000000003', 'ADOPTLOVE', 'Diskon 15% untuk adopter baru, min. Rp150.000', 'percent', 15, 150000, 75000, 200, true)
on conflict (id) do nothing;

insert into public.events (
  id, slug, name, description, event_date, start_time, end_time, location,
  ticket_price, capacity, sold_count, linked_pet_id
) values
  ('cccccccc-cccc-4ccc-8ccc-000000000001', 'adoption-day-desember', 'Adoption Day: Home for the Holidays',
   'Temui kucing dan anjing yang mencari rumah, konsultasi gratis dengan dokter hewan, dan sesi bermain bersama.',
   current_date + 12, '10:00', '16:00', 'Pawnesia Flagship, Kebayoran Baru', 0, 120, 67,
   '88888888-8888-4888-8888-000000000001'),
  ('cccccccc-cccc-4ccc-8ccc-000000000002', 'kelas-grooming-dasar', 'Kelas Grooming Dasar untuk Pemilik',
   'Belajar menyikat, memotong kuku, dan memandikan hewan dengan aman bersama senior groomer kami.',
   current_date + 20, '13:00', '15:30', 'Pawnesia Studio, Lt. 2', 150000, 20, 11, null)
on conflict (id) do nothing;

commit;
