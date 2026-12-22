-- VeiculosHub — Schema Supabase (idempotente)
-- Execute este SQL no SQL Editor do seu projeto Supabase.

create table if not exists public.vehicles (
  id text primary key,
  make text not null,
  model text not null,
  year integer not null,
  price numeric(12, 2) not null default 0,
  status text not null default 'Disponível',
  vin text not null,
  plate text,
  mileage integer,
  color text,
  created_at timestamptz not null default now()
);

create table if not exists public.deals (
  id text primary key,
  customer_name text not null,
  customer_phone text,
  vehicle_model text not null,
  value numeric(12, 2) not null default 0,
  stage text not null default 'Novo Lead',
  salesperson_name text not null,
  salesperson_initials text not null,
  last_contact text not null default '',
  next_action_date text,
  cadence_status text not null default 'Nenhuma',
  created_at timestamptz not null default now()
);

create table if not exists public.deal_activities (
  id text primary key,
  deal_id text not null references public.deals(id) on delete cascade,
  type text not null,
  date text not null,
  notes text not null,
  salesperson text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id text primary key,
  name text not null,
  owner text not null,
  upload_date text not null,
  type text not null,
  status text not null default 'Pendente',
  file_name text,
  file_size integer,
  file_data_url text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.proxies (
  id text primary key,
  grantor text not null,
  grantee text not null,
  linked_vehicle text not null,
  issue_date text not null,
  expiry_date text not null,
  status text not null default 'Ativa',
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.vehicle_movements (
  id text primary key,
  type text not null,
  vehicle_label text not null,
  plate text not null,
  date text not null,
  responsible text not null,
  reason text not null,
  mileage integer,
  notes text,
  created_at timestamptz not null default now()
);

-- RLS (Row Level Security)
-- Para desenvolvimento/demonstração inicial com chave publishable, políticas abertas.
-- Em produção com Supabase Auth, restrinja usando `auth.role() = 'authenticated'`.
alter table public.vehicles enable row level security;
alter table public.deals enable row level security;
alter table public.deal_activities enable row level security;
alter table public.documents enable row level security;
alter table public.proxies enable row level security;
alter table public.vehicle_movements enable row level security;

drop policy if exists "allow_all_vehicles" on public.vehicles;
create policy "allow_all_vehicles" on public.vehicles for all using (true) with check (true);

drop policy if exists "allow_all_deals" on public.deals;
create policy "allow_all_deals" on public.deals for all using (true) with check (true);

drop policy if exists "allow_all_deal_activities" on public.deal_activities;
create policy "allow_all_deal_activities" on public.deal_activities for all using (true) with check (true);

drop policy if exists "allow_all_documents" on public.documents;
create policy "allow_all_documents" on public.documents for all using (true) with check (true);

drop policy if exists "allow_all_proxies" on public.proxies;
create policy "allow_all_proxies" on public.proxies for all using (true) with check (true);

drop policy if exists "allow_all_vehicle_movements" on public.vehicle_movements;
create policy "allow_all_vehicle_movements" on public.vehicle_movements for all using (true) with check (true);
