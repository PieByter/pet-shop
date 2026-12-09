-- ============================================================================
-- Promosikan akun menjadi staf/admin.
-- 1. Daftar akun dulu lewat aplikasi pada /daftar (atau Auth > Users di dashboard).
-- 2. Ganti email di bawah, lalu jalankan di SQL Editor Supabase.
-- ============================================================================

-- Super admin (akses semua modul)
update public.profiles p
set role = 'super_admin'
from auth.users u
where p.id = u.id
  and u.email = 'admin@example.com';

-- Pilihan peran staf:
-- 'warehouse'  → produk, stok, pesanan, voucher
-- 'service'    → booking grooming/klinik
-- 'hotel'      → pet hotel & laporan harian
-- 'adoption'   → listing & pengajuan adopsi
-- 'cafe'       → menu, reservasi, antrean dapur
-- Contoh:
-- update public.profiles p set role = 'hotel'
-- from auth.users u where p.id = u.id and u.email = 'hotel@example.com';

-- Cek hasil:
select p.id, u.email, p.full_name, p.role
from public.profiles p
join auth.users u on u.id = p.id
order by p.created_at;
