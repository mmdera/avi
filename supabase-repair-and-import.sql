-- AViyanshi dashboard repair + schedule import + rewards setup
-- Run the ENTIRE script once in Supabase SQL Editor. Safe to re-run: schedule rows are upserted.

create extension if not exists pgcrypto;

create table if not exists public.tests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text default '',
  test_date date not null,
  max_marks numeric not null default 30,
  marks numeric null,
  reward_amount numeric not null default 0,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.tests add column if not exists title text;
alter table public.tests add column if not exists subject text default '';
alter table public.tests add column if not exists test_date date;
alter table public.tests add column if not exists max_marks numeric default 30;
alter table public.tests add column if not exists marks numeric;
alter table public.tests add column if not exists reward_amount numeric default 0;
alter table public.tests add column if not exists completed boolean default false;
alter table public.tests add column if not exists created_at timestamptz default now();

create table if not exists public.reward_credits (
  id uuid primary key default gen_random_uuid(),
  amount numeric not null check (amount > 0),
  credit_date date not null default current_date,
  note text default 'Reward credited',
  created_at timestamptz not null default now()
);
create table if not exists public.reward_ledger (
  id uuid primary key default gen_random_uuid(),
  amount numeric not null check (amount > 0),
  ledger_date date not null default current_date,
  note text default 'Reward balance',
  credited boolean not null default false,
  credited_at timestamptz null,
  created_at timestamptz not null default now()
);
alter table public.reward_credits enable row level security;
alter table public.reward_ledger enable row level security;
alter table public.tests enable row level security;

-- Remove accidental duplicate rows before creating the natural-key index.
with ranked as (
  select id, row_number() over (partition by test_date, subject, title order by created_at nulls last, id) as rn
  from public.tests
  where test_date is not null
)
delete from public.tests t using ranked r where t.id=r.id and r.rn>1;

create unique index if not exists tests_schedule_unique
on public.tests(test_date, subject, title);

-- Public dashboard read access.
drop policy if exists "Public can view tests" on public.tests;
create policy "Public can view tests" on public.tests for select to anon, authenticated using (true);
drop policy if exists "Public can view reward credits" on public.reward_credits;
create policy "Public can view reward credits" on public.reward_credits for select to anon, authenticated using (true);
drop policy if exists "Public can view reward ledger" on public.reward_ledger;
create policy "Public can view reward ledger" on public.reward_ledger for select to anon, authenticated using (true);

-- Only this admin account can write.
drop policy if exists "Admin can manage tests" on public.tests;
create policy "Admin can manage tests" on public.tests for all to authenticated
using (auth.uid() = '469a401f-fd2a-41c4-96dc-886d700c0a85'::uuid) with check (auth.uid() = '469a401f-fd2a-41c4-96dc-886d700c0a85'::uuid);
drop policy if exists "Admin can manage reward credits" on public.reward_credits;
create policy "Admin can manage reward credits" on public.reward_credits for all to authenticated
using (auth.uid() = '469a401f-fd2a-41c4-96dc-886d700c0a85'::uuid) with check (auth.uid() = '469a401f-fd2a-41c4-96dc-886d700c0a85'::uuid);
drop policy if exists "Admin can manage reward ledger" on public.reward_ledger;
create policy "Admin can manage reward ledger" on public.reward_ledger for all to authenticated
using (auth.uid() = '469a401f-fd2a-41c4-96dc-886d700c0a85'::uuid) with check (auth.uid() = '469a401f-fd2a-41c4-96dc-886d700c0a85'::uuid);

-- Import all 25 schedule tests. Re-running this block updates existing matching rows instead of duplicating them.
insert into public.tests (title, subject, test_date, max_marks, marks, reward_amount, completed) values
('Electric Charges, Potential','Physics','2026-12-19',30,null,0,false),
('Ecosystem, Population','Biology','2026-12-20',30,null,0,false),
('DF Block, Coordination Compound','Chemistry','2026-12-21',30,null,0,false),
('Ray Optics, Wave Optics','Physics','2026-12-22',30,null,0,false),
('Biotech I, Biotech II','Biology','2026-12-23',30,null,0,false),
('Halogen Derivatives, APE','Chemistry','2026-12-25',30,null,0,false),
('EMI, EMW','Physics','2026-12-26',30,null,0,false),
('SRFP, HR','Biology','2026-12-27',30,null,0,false),
('AKC','Chemistry','2026-12-28',30,null,0,false),
('Magnetism I, Magnetism II','Physics','2026-12-30',30,null,0,false),
('Solution, Kinetics','Chemistry','2026-12-31',30,null,0,false),
('RH, Microbes, Biodiversity','Biology','2027-01-01',30,null,0,false),
('AC','Physics','2027-01-02',30,null,0,false),
('MBI','Biology','2027-01-05',30,null,0,false),
('Amines, Biomolecules','Chemistry','2027-01-06',30,null,0,false),
('Current Electricity','Physics','2027-01-07',30,null,0,false),
('Electrochemistry','Chemistry','2027-01-08',30,null,0,false),
('Inheritance I, Evolution','Biology','2027-01-09',30,null,0,false),
('Modern Physics','Physics','2027-01-10',30,null,0,false),
('Wave Optics, Semiconductors','Physics','2027-01-11',30,null,0,false),
('HHD','Biology','2027-01-12',30,null,0,false),
('Full Syllabus','Physics','2027-01-15',30,null,0,false),
('Full Syllabus','Chemistry','2027-01-17',30,null,0,false),
('Full Syllabus','Biology','2027-01-19',30,null,0,false),
('Full Syllabus','English','2027-01-20',30,null,0,false)
on conflict (test_date, subject, title) do update set
  max_marks=excluded.max_marks;
