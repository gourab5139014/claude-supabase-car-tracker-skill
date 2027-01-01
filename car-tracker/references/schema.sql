-- Car Tracker database setup.
-- Safe to run more than once. It never deletes data.
--
-- The tables live in a private area of the database (the "legacy" schema).
-- Supabase does not expose that area to the public web API.
-- Row Level Security is also on, with no public policies.
-- Together, these two steps keep the data private.
-- Claude reaches the data through the Supabase connector, which signs in as the owner.

create schema if not exists legacy;

-- One row for the one car.
create table if not exists legacy.vehicles (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz default now(),
  user_id     uuid,
  name        text not null,
  make        text,
  model       text,
  year        integer,
  active      boolean default true
);

-- One row for each fill-up.
create table if not exists legacy.refuelings (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz default now(),
  date           date not null,
  odometer       integer not null,
  volume_gal     numeric,
  price_per_gal  numeric,
  total_cost     numeric,
  fuel_type      text default 'Gasoline',
  full_tank      boolean default true,
  distance_mi    numeric,
  notes          text,
  user_id        uuid,
  vehicle_id     uuid not null references legacy.vehicles(id)
);

-- One row for each repair or maintenance visit.
create table if not exists legacy.services (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz default now(),
  date         date not null,
  odometer     integer,
  description  text not null,
  cost         numeric,
  category     text,
  location     text,
  notes        text,
  user_id      uuid,
  vehicle_id   uuid not null references legacy.vehicles(id)
);

-- One row for each other cost (insurance, registration, parking, tolls, and so on).
create table if not exists legacy.expenses (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz default now(),
  date         date not null,
  odometer     integer,
  description  text not null,
  cost         numeric,
  category     text,
  notes        text,
  user_id      uuid,
  vehicle_id   uuid not null references legacy.vehicles(id)
);

-- Speed up the common questions.
create index if not exists refuelings_vehicle_odometer_idx on legacy.refuelings (vehicle_id, odometer);
create index if not exists services_vehicle_date_idx on legacy.services (vehicle_id, date);
create index if not exists expenses_vehicle_date_idx on legacy.expenses (vehicle_id, date);

-- Lock the tables against the public web API.
alter table legacy.vehicles    enable row level security;
alter table legacy.refuelings  enable row level security;
alter table legacy.services    enable row level security;
alter table legacy.expenses    enable row level security;
