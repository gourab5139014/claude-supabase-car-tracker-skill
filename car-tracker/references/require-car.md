# Require a car on every record

Older car records let a fill-up, service, or other cost exist with no car. Use this guide to change that.

First count, in the same turn, before you tell the user anything about this. Then tell them in plain words what you found and how many records have no car.

## Steps

1. **Count.** Run this with `execute_sql`:

   ```sql
   select (select count(*) from legacy.vehicles) as cars,
          (select count(*) from legacy.refuelings where vehicle_id is null) as fill_ups,
          (select count(*) from legacy.services where vehicle_id is null) as services,
          (select count(*) from legacy.expenses where vehicle_id is null) as expenses;
   ```

2. **Tell the user and decide from the counts.** Say: "Your records can be saved without a car. NUMBER of your records have no car." Then follow the line that applies:
   - No record is without a car: say what will change. Ask for a "yes". Go to step 4.
   - Some records are without a car, and there is no car: do **Step 5** of SKILL.md to add the car. Then count again.
   - Some records are without a car, and there is one car: say how many records will get that car. Ask twice, as the safety rules require. Then go to step 3.
   - Some records are without a car, and there are several cars: tell the user. Do not choose a car for them. Do not change anything.

3. **Give the records the car.** Only after the second "yes":

   ```sql
   update legacy.refuelings set vehicle_id = (select id from legacy.vehicles) where vehicle_id is null;
   update legacy.services set vehicle_id = (select id from legacy.vehicles) where vehicle_id is null;
   update legacy.expenses set vehicle_id = (select id from legacy.vehicles) where vehicle_id is null;
   ```

4. **Require the car.** Run this with `apply_migration`. Use the migration name `require_car_on_records`:

   ```sql
   alter table legacy.refuelings alter column vehicle_id set not null;
   alter table legacy.services alter column vehicle_id set not null;
   alter table legacy.expenses alter column vehicle_id set not null;
   ```

If the user says no, change nothing. Continue with what they asked for.
