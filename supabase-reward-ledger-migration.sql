-- Run this in Supabase SQL Editor after replacing the admin UUID below.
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
