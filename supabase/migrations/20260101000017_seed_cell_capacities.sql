-- ---------------------------------------------------------------------------
-- Seed cell_capacities from the ALMM-listed manufacturer capacity figures
-- supplied for the Cell Capacity tab. Only normalized per-manufacturer rows
-- are stored -- the source sheet's per-technology TOTAL and GRAND TOTAL
-- cells are intentionally not inserted, since those are derived in
-- application code from these rows (see the Cell Capacity page/table).
-- ---------------------------------------------------------------------------
insert into public.cell_capacities (technology, manufacturer, capacity_mw, display_order) values
  ('TOPCon', 'Waaree Energies', 4021, 1),
  ('TOPCon', 'Mundra Solar PV Ltd.', 2298, 2),
  ('TOPCon', 'Emmvee Energy', 2153, 3),
  ('TOPCon', 'Premier Energies PV', 1358, 4),
  ('TOPCon', 'Avaada Electro', 7117, 5),
  ('TOPCon', 'RenewSys India', 552, 6),
  ('TOPCon', 'Jupiter Solartech', 1297, 7),
  ('TOPCon', 'TP Solar', 53, 8),
  ('TOPCon', 'GOPIN Semicon', 2420, 9),
  ('TOPCon', 'GREW Solar', 2407, 10),
  ('Mono PERC', 'TP Solar', 4480, 1),
  ('Mono PERC', 'Mundra Solar Energy', 1939, 2),
  ('Mono PERC', 'ReNew Photovoltaics', 1766, 3),
  ('Mono PERC', 'Waaree Energies', 1328, 4),
  ('Mono PERC', 'Websol Energy', 1202, 5),
  ('Mono PERC', 'Premier Energies Intl.', 1174, 6),
  ('Mono PERC', 'Fujiyama', 1077, 7),
  ('Mono PERC', 'Evervolt Solar', 1074, 8),
  ('Mono PERC', 'Jupiter Solartech', 991, 9),
  ('Mono PERC', 'Jupiter International', 779, 10),
  ('Mono PERC', 'Ampin Solar One (Ampin-Jupiter JV)', 1160, 11),
  ('Mono PERC', 'Premier Energies PV', 1280, 12),
  ('Mono PERC', 'Tata Power Renewable', 280, 13),
  ('HJT', 'Reliance Industries', 3369, 1),
  ('Thin Film', 'FS India Solar Ventures', 3433, 1)
on conflict do nothing;
