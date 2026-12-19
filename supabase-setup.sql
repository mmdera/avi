-- Run this in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.tests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text default '',
  test_date date not null,
  max_marks numeric not null default 30 check (max_marks > 0),
  marks numeric null check (marks is null or marks >= 0),
  reward_amount numeric not null default 0 check (reward_amount >= 0),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.reward_credits (
  id uuid primary key default gen_random_uuid(),
  amount numeric not null check (amount > 0),
  credit_date date not null default current_date,
  note text default 'Reward credited',
  created_at timestamptz not null default now()
);

alter table public.tests enable row level security;
alter table public.reward_credits enable row level security;

-- Public visitors can read the dashboard data.
drop policy if exists "Public can view tests" on public.tests;
create policy "Public can view tests" on public.tests for select to anon, authenticated using (true);
drop policy if exists "Public can view reward credits" on public.reward_credits;
create policy "Public can view reward credits" on public.reward_credits for select to anon, authenticated using (true);

-- Replace the UUID below with YOUR admin user's auth.users UUID.
-- Re-run these two policies after replacement.
drop policy if exists "Admin can manage tests" on public.tests;
create policy "Admin can manage tests" on public.tests for all to authenticated
using (auth.uid() = '469a401f-fd2a-41c4-96dc-886d700c0a85'::uuid)
with check (auth.uid() = '469a401f-fd2a-41c4-96dc-886d700c0a85'::uuid);

drop policy if exists "Admin can manage reward credits" on public.reward_credits;
create policy "Admin can manage reward credits" on public.reward_credits for all to authenticated
using (auth.uid() = '469a401f-fd2a-41c4-96dc-886d700c0a85'::uuid)
with check (auth.uid() = '469a401f-fd2a-41c4-96dc-886d700c0a85'::uuid);

-- Optional sample tests (delete or edit as needed):
-- insert into public.tests (title, subject, test_date, max_marks, reward_amount)
-- values ('Physics Test 01', 'Electrostatics', current_date, 30, 100);


-- Reward ledger: each entry starts pending and can be transferred to credited individually.
create table if not exists public.reward_ledger (
  id uuid primary key default gen_random_uuid(),
  amount numeric not null check (amount > 0),
  ledger_date date not null default current_date,
  note text default 'Reward balance',
  credited boolean not null default false,
  credited_at timestamptz null,
  created_at timestamptz not null default now()
);
alter table public.reward_ledger enable row level security;
drop policy if exists "Public can view reward ledger" on public.reward_ledger;
create policy "Public can view reward ledger" on public.reward_ledger for select to anon, authenticated using (true);
drop policy if exists "Admin can manage reward ledger" on public.reward_ledger;
create policy "Admin can manage reward ledger" on public.reward_ledger for all to authenticated
using (auth.uid() = '469a401f-fd2a-41c4-96dc-886d700c0a85'::uuid)
with check (auth.uid() = '469a401f-fd2a-41c4-96dc-886d700c0a85'::uuid);
