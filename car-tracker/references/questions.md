# Answer questions about the car

Use this guide when the user asks about gas mileage, costs, or service history. These questions only read data. Use `execute_sql` and run only `select` statements.

Answer in plain words. Give the number first. Then add a short explanation. Round money to 2 decimals. Round MPG to 1 decimal.

If a query returns no rows, say: "There are no records yet." Offer to log one.

## Last oil change

```sql
select date, odometer, description, cost, location
from legacy.services
where category = 'Oil Change' or description ilike '%oil change%'
order by date desc
limit 3;
```

Then get the latest odometer reading:

```sql
select max(odometer) as latest_odometer from legacy.refuelings;
```

Tell the user the date, the odometer at the oil change, and the miles since then. Remind the user to check the manual for the right interval.

## Gas mileage (MPG)

Measure MPG from one full tank to the next. The gallons include every partial fill in between. The first full tank has no MPG, because there is no earlier starting point. Do not calculate MPG from one record alone.

**Recent full tanks:**

```sql
with f as (
  select date, odometer, volume_gal, total_cost, full_tank,
         count(*) filter (where full_tank)
           over (order by odometer rows between unbounded preceding and 1 preceding) as tank
  from legacy.refuelings
),
tanks as (
  select max(date) filter (where full_tank) as date,
         max(odometer) filter (where full_tank) as odometer,
         sum(volume_gal) as gallons, sum(total_cost) as total_cost
  from f
  group by tank
),
m as (
  select *, odometer - lag(odometer) over (order by odometer) as miles
  from tanks
  where odometer is not null
)
select date, odometer, gallons, total_cost, miles,
       round(miles / nullif(gallons, 0), 1) as mpg
from m
where miles is not null
order by odometer desc
limit 10;
```

**Average over a time period.** Change the interval as needed:

```sql
with f as (
  select date, odometer, volume_gal, total_cost, full_tank,
         count(*) filter (where full_tank)
           over (order by odometer rows between unbounded preceding and 1 preceding) as tank
  from legacy.refuelings
),
tanks as (
  select max(date) filter (where full_tank) as date,
         max(odometer) filter (where full_tank) as odometer,
         sum(volume_gal) as gallons, sum(total_cost) as total_cost
  from f
  group by tank
),
m as (
  select *, odometer - lag(odometer) over (order by odometer) as miles
  from tanks
  where odometer is not null
)
select round(sum(miles) / nullif(sum(gallons), 0), 1) as avg_mpg,
       sum(miles) as miles, sum(gallons) as gallons
from m
where miles is not null and date >= current_date - interval '90 days';
```

Dividing total miles by total gallons gives a better average than averaging each MPG value.

If one fill-up has a very high or low MPG, mention that a missed fill-up, a partial fill, or a long trip can cause it.

## Fuel spending

**By month:**

```sql
select to_char(date_trunc('month', date), 'YYYY-MM') as month,
       round(sum(total_cost), 2) as spent,
       round(sum(volume_gal), 1) as gallons,
       round(sum(total_cost) / nullif(sum(volume_gal), 0), 3) as avg_price_per_gal
from legacy.refuelings
group by 1
order by 1 desc
limit 12;
```

## Service history

```sql
select date, odometer, category, description, cost, location
from legacy.services
order by date desc
limit 20;
```

## Total cost of owning the car

```sql
select 'Fuel' as type, round(coalesce(sum(total_cost), 0), 2) as total from legacy.refuelings
union all
select 'Service', round(coalesce(sum(cost), 0), 2) from legacy.services
union all
select 'Other costs', round(coalesce(sum(cost), 0), 2) from legacy.expenses;
```

For one year, add `where date >= current_date - interval '1 year'` to each part.

## Cost per mile

```sql
with span as (
  select min(date) as first_date, max(date) as last_date,
         min(odometer) as first_odometer,
         max(odometer) - min(odometer) as driven
  from legacy.refuelings
),
costs as (
  select (select coalesce(sum(total_cost), 0) from legacy.refuelings, span
            where odometer > first_odometer)
       + (select coalesce(sum(cost), 0) from legacy.services, span
            where date between first_date and last_date)
       + (select coalesce(sum(cost), 0) from legacy.expenses, span
            where date between first_date and last_date) as total
)
select first_date, last_date, driven, round(total, 2) as total_cost,
       round(total / nullif(driven, 0), 3) as cost_per_mile
from span, costs;
```

The query leaves out the fuel from the first fill-up, because the car used it after the starting point. It counts other costs from the first fill-up date to the last. It matches them to the miles driven in the same period. Tell the user it is an estimate. It is less exact when there are few fill-ups.

## Pictures

If the user asks for a chart, make one with the data. Examples: MPG over time or fuel spending by month.

## Fixing a mistake in a record

If the user says a record is wrong, find it with a `select` first. Show the record. Say exactly what you will change. Ask twice for confirmation, as the safety rules in SKILL.md require. Then run one `update` or `delete` that targets that record by its `id`. Never run an `update` or `delete` without a `where id = ...` condition.
