-- ============================================================================
-- Notifikasi internal admin saat stok varian menipis.
-- ============================================================================

create or replace function public.notify_low_stock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product_name text;
begin
  if new.stock <= 5 and (tg_op = 'INSERT' or old.stock > 5) then
    select name into v_product_name from public.products where id = new.product_id;
    insert into public.notifications (audience, title, body, link)
    values (
      'admin',
      'Stok menipis',
      coalesce(v_product_name, 'Produk') || ' · varian ' || new.name || ' tersisa ' || new.stock || ' unit.',
      '/admin/produk'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists product_variants_low_stock on public.product_variants;
create trigger product_variants_low_stock
  after insert or update of stock on public.product_variants
  for each row execute function public.notify_low_stock();
