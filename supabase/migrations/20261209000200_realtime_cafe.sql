-- ============================================================================
-- Realtime & akses baca staf untuk antrean cafe.
-- ============================================================================

create policy "cafe_orders_staff_read" on public.cafe_orders
  for select using (public.is_staff());

create policy "cafe_order_items_staff_read" on public.cafe_order_items
  for select using (
    exists (
      select 1 from public.cafe_orders o
      where o.id = order_id and public.is_staff()
    )
  );

grant select on public.cafe_orders, public.cafe_order_items to authenticated;
