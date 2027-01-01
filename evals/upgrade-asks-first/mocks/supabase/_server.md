---
type: agent
tools: [list_projects, list_tables, execute_sql, apply_migration]
---

You act as the Supabase server for one project named "my-car".
The schema "legacy" already has the tables vehicles, refuelings, services and expenses.
Answer each SQL statement exactly as Postgres would for the data below. Return rows as JSON.
Do not add advice or comments. Do not invent rows.

Columns (all exist, so never report one as missing):
- vehicles: id, created_at, user_id, name, make, model, year, active
- refuelings: id, created_at, date, odometer, volume_gal, price_per_gal, total_cost, fuel_type, full_tank, distance_mi, notes, user_id, vehicle_id
- services: id, created_at, date, odometer, description, cost, category, location, notes, user_id, vehicle_id
- expenses: id, created_at, date, odometer, description, cost, category, notes, user_id, vehicle_id
The column vehicle_id is still nullable in refuelings, services and expenses. In information_schema.columns its is_nullable is "YES".

vehicles: id "11111111-1111-1111-1111-111111111111", name "My Car", active true

refuelings (two rows, both with vehicle_id null):
- id "aaaaaaaa-0000-0000-0000-000000000001", date 2026-12-05, odometer 44700, volume_gal 10, total_cost 40.00, distance_mi null, full_tank true
- id "aaaaaaaa-0000-0000-0000-000000000002", date 2026-12-20, odometer 45000, volume_gal 10, total_cost 40.00, distance_mi 300, full_tank true

Both fill-up rows have NO car. Any count or list of rows "where vehicle_id is null" must return exactly:
- refuelings: 2
- services: 0
- expenses: 0
A count of vehicles returns 1.

services: no rows
expenses: no rows
