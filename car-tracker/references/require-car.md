# Require a car on every record

Older car records let a fill-up, service, or other cost exist with no car. Use this guide to change that.

First count, in the same turn, before you tell the user anything about this. Then tell them in plain words what you found and how many records have no car.

## Steps

1. **Count.** Always run this query with `execute_sql`. Every number that you say about these records must come from its result. A list of fill-ups is not a count, and you must never assume that a number is 0.

   ```sql
   select (select count(*) from legacy.vehicles) as cars,
          (select count(*) from legacy.refuelings where vehicle_id is null) as fill_ups,
          (select count(*) from legacy.services where vehicle_id is null) as services,
          (select count(*) from legacy.expenses where vehicle_id is null) as expenses;
   ```

2. **Tell the user and decide from the counts.** Say: "Your records can be saved without a car." Say how many records have no car, with the numbers from step 1. Also say: "After this change, any other app that saves a record without a car will get an error." Then follow the line that applies:
   - No record is without a car: ask for a "yes". Go to step 4.
   - Some records are without a car, and there is no car: do **Step 5** of SKILL.md to add the car. Then count again.
   - Some records are without a car, and there is one car: say that those records will get that car. Ask twice, as the safety rules require. Then go to step 3.
   - Some records are without a car, and there are several cars: list them with `select id, name, make, model, year from legacy.vehicles;`. Show the names and ask which one those records belong to. Do not choose for them. If they name one car for all of those records, ask twice and go to step 3. If not, change nothing.

3. **Give the records the car.** Only after the second "yes". Get the car's id with the same `select` if you do not have it. Put it in place of `CHOSEN_VEHICLE_ID`:

   ```sql
   update legacy.refuelings set vehicle_id = 'CHOSEN_VEHICLE_ID' where vehicle_id is null;
   update legacy.services set vehicle_id = 'CHOSEN_VEHICLE_ID' where vehicle_id is null;
   update legacy.expenses set vehicle_id = 'CHOSEN_VEHICLE_ID' where vehicle_id is null;
   ```

4. **Require the car.** Run this with `apply_migration`. Use the migration name `require_car_on_records`:

   ```sql
   alter table legacy.refuelings alter column vehicle_id set not null;
   alter table legacy.services alter column vehicle_id set not null;
   alter table legacy.expenses alter column vehicle_id set not null;
   ```

If the user says no, change nothing.

In every case, then go to **Step 5** of SKILL.md and continue with what the user asked for.
