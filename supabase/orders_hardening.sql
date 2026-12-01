-- =====================================================================
-- Optional hardening for the `orders` table – run in Supabase → SQL Editor
-- AFTER setting SUPABASE_SERVICE_ROLE_KEY on Vercel and redeploying.
--
-- Orders are now written only by the server (/api/checkout) after a verified
-- Razorpay payment. The website no longer inserts orders from the browser, so the
-- public (anon) key doesn't need write access – removing it stops anyone from
-- inserting fake orders with the public key.
-- =====================================================================

-- One row per Razorpay payment (verify + webhook can both arrive).
create unique index if not exists orders_payment_id_key on public.orders (payment_id);

alter table public.orders enable row level security;

-- Drop any policy that lets the public key insert/update/delete orders.
do $$
declare p record;
begin
  for p in select policyname from pg_policies
           where schemaname = 'public' and tablename = 'orders' and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  loop
    execute format('drop policy %I on public.orders', p.policyname);
  end loop;
end $$;

revoke insert, update, delete on public.orders from anon;

-- /admin (logged-in CMS admins) can still read orders.
drop policy if exists "admins read orders" on public.orders;
create policy "admins read orders" on public.orders for select to authenticated using (public.cms_is_admin());
