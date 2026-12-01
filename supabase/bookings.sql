-- =====================================================================
-- ₹99 strategy-session bookings – run ONCE in Supabase → SQL Editor.
-- Used by /api/booking when SUPABASE_SERVICE_ROLE_KEY is set on the server.
-- (Without it, bookings are stored in the private Vercel Blob store instead.)
-- =====================================================================

create table if not exists public.strategy_bookings (
  id uuid primary key,
  idempotency_key text not null unique,
  status text not null check (status in ('pending', 'paid')),
  service text not null,
  answers jsonb not null,
  contact jsonb not null,
  email text not null,
  phone text not null,
  amount integer not null,
  currency text not null default 'INR',
  razorpay_order_id text unique,
  razorpay_payment_id text unique,   -- one payment can never confirm two bookings
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists strategy_bookings_paid_email_idx on public.strategy_bookings (email, paid_at) where status = 'paid';
create index if not exists strategy_bookings_paid_phone_idx on public.strategy_bookings (phone, paid_at) where status = 'paid';
create index if not exists strategy_bookings_created_idx on public.strategy_bookings (created_at desc);

-- Lock the table down: no access with the public anon key at all.
-- The server uses the service-role key, which bypasses RLS.
alter table public.strategy_bookings enable row level security;
revoke all on public.strategy_bookings from anon, authenticated;

-- Optional: let CMS admins (see cms.sql) read bookings from the dashboard / admin tools.
drop policy if exists "admins read bookings" on public.strategy_bookings;
create policy "admins read bookings" on public.strategy_bookings
  for select to authenticated using (public.cms_is_admin());
grant select on public.strategy_bookings to authenticated;
