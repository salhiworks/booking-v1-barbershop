-- =============================================================
-- Shears & Steel — Barbershop database schema
-- Run inside the Supabase SQL Editor.
-- =============================================================

create extension if not exists "pgcrypto";

-- ----------- services ----------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  duration_minutes integer not null default 30,
  price numeric(10,2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------- appointments ------------------------------------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  service_id uuid references public.services(id) on delete set null,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'pending',
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists appointments_date_idx
  on public.appointments(appointment_date);

-- ----------- business_hours ----------------------------------
create table if not exists public.business_hours (
  id uuid primary key default gen_random_uuid(),
  weekday integer not null unique check (weekday between 0 and 6),
  is_open boolean not null default true,
  start_time time not null default '09:00',
  end_time time not null default '19:00'
);

-- ----------- blocked_dates -----------------------------------
create table if not exists public.blocked_dates (
  id uuid primary key default gen_random_uuid(),
  blocked_date date not null unique,
  reason text,
  created_at timestamptz not null default now()
);

-- ----------- barbershop_settings -----------------------------
create table if not exists public.barbershop_settings (
  id uuid primary key default gen_random_uuid(),
  barbershop_name text not null default 'Shears & Steel',
  barbershop_email text,
  barbershop_phone text,
  barbershop_address text,
  slot_interval_minutes integer not null default 30,
  booking_notice_hours integer not null default 2,
  created_at timestamptz not null default now()
);

-- ----------- admin_users -------------------------------------
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- =============================================================
-- Row Level Security
-- =============================================================
alter table public.services enable row level security;
alter table public.appointments enable row level security;
alter table public.business_hours enable row level security;
alter table public.blocked_dates enable row level security;
alter table public.barbershop_settings enable row level security;
alter table public.admin_users enable row level security;

-- helper: is the caller an admin?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users a
    where a.user_id = auth.uid()
  );
$$;

-- ---------- services policies --------------------------------
drop policy if exists "services_public_read"      on public.services;
drop policy if exists "services_admin_write"      on public.services;
create policy "services_public_read" on public.services
  for select to anon, authenticated using (true);
create policy "services_admin_write" on public.services
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- appointments policies ----------------------------
drop policy if exists "appointments_public_insert" on public.appointments;
drop policy if exists "appointments_admin_read"    on public.appointments;
drop policy if exists "appointments_admin_write"   on public.appointments;
drop policy if exists "appointments_anon_check"    on public.appointments;
-- Anyone can create a booking
create policy "appointments_public_insert" on public.appointments
  for insert to anon, authenticated with check (true);
-- Anyone can read minimal fields needed for slot conflict checks
create policy "appointments_anon_check" on public.appointments
  for select to anon, authenticated using (true);
-- Admins can update / delete
create policy "appointments_admin_write" on public.appointments
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "appointments_admin_delete" on public.appointments
  for delete to authenticated using (public.is_admin());

-- ---------- business_hours policies --------------------------
drop policy if exists "hours_public_read"  on public.business_hours;
drop policy if exists "hours_admin_write"  on public.business_hours;
create policy "hours_public_read" on public.business_hours
  for select to anon, authenticated using (true);
create policy "hours_admin_write" on public.business_hours
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- blocked_dates policies ---------------------------
drop policy if exists "blocked_public_read" on public.blocked_dates;
drop policy if exists "blocked_admin_write" on public.blocked_dates;
create policy "blocked_public_read" on public.blocked_dates
  for select to anon, authenticated using (true);
create policy "blocked_admin_write" on public.blocked_dates
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- barbershop_settings policies ---------------------
drop policy if exists "settings_public_read" on public.barbershop_settings;
drop policy if exists "settings_admin_write" on public.barbershop_settings;
create policy "settings_public_read" on public.barbershop_settings
  for select to anon, authenticated using (true);
create policy "settings_admin_write" on public.barbershop_settings
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- admin_users policies -----------------------------
drop policy if exists "admin_users_self_read" on public.admin_users;
create policy "admin_users_self_read" on public.admin_users
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- =============================================================
-- Seed data
-- =============================================================
insert into public.barbershop_settings (barbershop_name, barbershop_email, barbershop_phone, barbershop_address, slot_interval_minutes, booking_notice_hours)
select 'Shears & Steel', 'hello@shearsandsteel.co', '+1 (555) 014-2255', '128 Oak Street, Brooklyn, NY 11201', 30, 2
where not exists (select 1 from public.barbershop_settings);

insert into public.business_hours (weekday, is_open, start_time, end_time) values
  (0, false, '10:00', '17:00'),
  (1, true,  '09:00', '19:00'),
  (2, true,  '09:00', '19:00'),
  (3, true,  '09:00', '20:00'),
  (4, true,  '09:00', '20:00'),
  (5, true,  '09:00', '20:00'),
  (6, true,  '09:00', '18:00')
on conflict (weekday) do nothing;

insert into public.services (name, description, duration_minutes, price, is_active) values
  ('Signature Haircut', 'Precision cut tailored to your face, hair texture, and lifestyle. Includes consultation, shampoo, and finish.', 45, 45, true),
  ('Skin Fade', 'A razor-clean fade with seamless blending and a sharp, modern silhouette.', 45, 50, true),
  ('Beard Sculpt', 'Hot towel prep, beard shaping with shears and trimmer, finished with conditioning oil.', 30, 30, true),
  ('Cut & Beard', 'A complete reset — full haircut paired with a tailored beard sculpt.', 75, 70, true),
  ('Hot Towel Shave', 'Traditional straight-razor shave with hot towels, pre-shave oil, and aftershave balm.', 45, 55, true),
  ('Heritage Service', 'The full chair experience — cut, beard, hot towel shave, and signature scalp massage.', 90, 95, true)
on conflict do nothing;
