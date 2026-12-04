-- ---------------------------------------------------------------------------
-- installed_capacity: India's installed power capacity by fiscal year (FY,
-- ending 31 March), in GW, broken down by source. Powers the "Renewable
-- Energy Trend" tab. Only the six source GW figures (+ total_gw, as given by
-- the source data) are stored -- year-over-year deltas/growth, source share
-- of total, and the "unallocated" gap between total_gw and the sum of the
-- six sources are all derived in application code, never stored, so they
-- can't drift from the underlying numbers after an edit in the admin panel.
--
-- total_gw is occasionally a few GW larger than the sum of the six source
-- columns (that is how the source data was supplied) -- see the
-- "unallocated" calculation in src/lib/data/installedCapacity.ts.
-- ---------------------------------------------------------------------------
create table if not exists public.installed_capacity (
  id uuid primary key default gen_random_uuid(),
  fiscal_year text not null unique,
  sort_order int not null,
  is_estimate boolean not null default false,
  total_gw numeric(10, 2) not null check (total_gw >= 0),
  thermal_gw numeric(10, 2) not null check (thermal_gw >= 0),
  large_hydro_gw numeric(10, 2) not null check (large_hydro_gw >= 0),
  nuclear_gw numeric(10, 2) not null check (nuclear_gw >= 0),
  solar_gw numeric(10, 2) not null check (solar_gw >= 0),
  wind_gw numeric(10, 2) not null check (wind_gw >= 0),
  other_res_gw numeric(10, 2) not null check (other_res_gw >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint installed_capacity_fiscal_year_format check (
    fiscal_year ~ '^[0-9]{4}-[0-9]{2}$'
    and (substring(fiscal_year from 6 for 2))::int = (substring(fiscal_year from 3 for 2)::int + 1) % 100
  )
);

create index if not exists installed_capacity_sort_order_idx on public.installed_capacity (sort_order);

create trigger installed_capacity_set_updated_at
  before update on public.installed_capacity
  for each row execute function public.set_updated_at();

alter table public.installed_capacity enable row level security;

create policy "installed_capacity_select_authenticated"
  on public.installed_capacity for select
  to authenticated
  using (true);

create policy "installed_capacity_write_admin"
  on public.installed_capacity for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Seed data. ON CONFLICT (fiscal_year) DO NOTHING so re-running this
-- migration (or applying it after edits already made in the admin panel)
-- never overwrites anything.
-- ---------------------------------------------------------------------------
insert into public.installed_capacity
  (fiscal_year, sort_order, is_estimate, total_gw, thermal_gw, large_hydro_gw, nuclear_gw, solar_gw, wind_gw, other_res_gw)
values
  ('2014-15', 1, false, 274.91, 188.90, 41.27, 5.78, 3.74, 23.35, 11.87),
  ('2015-16', 2, false, 305.16, 210.68, 42.78, 5.78, 6.76, 26.78, 12.38),
  ('2016-17', 3, false, 326.84, 218.33, 44.48, 6.78, 12.29, 32.28, 12.68),
  ('2017-18', 4, false, 344.01, 222.91, 45.29, 6.78, 21.65, 34.05, 13.33),
  ('2018-19', 5, false, 356.10, 226.28, 45.40, 6.78, 28.18, 35.63, 13.83),
  ('2019-20', 6, false, 370.10, 230.60, 45.70, 6.78, 34.63, 37.69, 14.70),
  ('2020-21', 7, false, 382.16, 234.73, 46.21, 6.78, 40.09, 39.25, 15.10),
  ('2021-22', 8, false, 399.50, 236.11, 46.72, 6.78, 54.00, 40.36, 15.53),
  ('2022-23', 9, false, 416.05, 237.27, 46.85, 6.78, 66.78, 42.63, 15.74),
  ('2023-24', 10, false, 441.97, 243.22, 46.93, 8.18, 81.81, 45.89, 15.94),
  ('2024-25', 11, false, 475.22, 246.94, 47.73, 8.18, 105.65, 50.04, 16.68),
  ('2025-26', 12, false, 532.50, 249.27, 51.17, 8.78, 150.26, 56.10, 16.92),
  ('2026-27', 13, true, 584.56, 251.49, 53.00, 10.00, 190.00, 63.00, 17.07),
  ('2027-28', 14, true, 623.23, 252.72, 54.00, 12.00, 214.00, 73.00, 17.51),
  ('2028-29', 15, true, 687.00, 258.57, 55.00, 12.00, 254.00, 83.00, 18.00),
  ('2029-30', 16, true, 747.00, 273.17, 58.00, 13.00, 285.00, 93.00, 18.00),
  ('2030-31', 17, true, 811.00, 288.75, 59.00, 14.00, 320.00, 103.00, 19.00),
  ('2031-32', 18, true, 877.00, 303.36, 61.00, 16.00, 356.00, 113.00, 20.00),
  ('2032-33', 19, true, 940.00, 311.15, 64.00, 19.00, 395.00, 123.00, 20.00),
  ('2033-34', 20, true, 999.00, 315.04, 66.00, 22.00, 434.00, 133.00, 21.00),
  ('2034-35', 21, true, 1063.00, 318.94, 75.00, 22.00, 474.00, 144.00, 21.00),
  ('2035-36', 22, true, 1121.00, 326.73, 78.00, 22.00, 509.00, 155.00, 22.00)
on conflict (fiscal_year) do nothing;
