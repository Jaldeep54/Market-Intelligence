-- ---------------------------------------------------------------------------
-- cell_capacities: admin-managed solar cell manufacturing capacity by
-- technology and manufacturer. One row per manufacturer/technology
-- combination, holding only the normalized MW figure -- GW, per-technology
-- subtotals, and the grand total are all derived in application code from
-- these rows, never stored, so there is nothing to keep in sync.
-- Read is open to every authenticated viewer (it powers the public Cell
-- Capacity tab); writes are admin-only, matching every other
-- admin-managed reference table (price_categories, price_products, ...).
-- ---------------------------------------------------------------------------
create table if not exists public.cell_capacities (
  id uuid primary key default gen_random_uuid(),
  technology text not null,
  manufacturer text not null,
  capacity_mw numeric not null check (capacity_mw >= 0),
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (technology, manufacturer)
);

create index if not exists cell_capacities_technology_idx on public.cell_capacities (technology, display_order);

create trigger cell_capacities_set_updated_at
  before update on public.cell_capacities
  for each row execute function public.set_updated_at();

alter table public.cell_capacities enable row level security;

create policy "cell_capacities_select_authenticated"
  on public.cell_capacities for select
  to authenticated
  using (true);

create policy "cell_capacities_write_admin"
  on public.cell_capacities for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
