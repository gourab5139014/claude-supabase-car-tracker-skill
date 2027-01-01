# Log a fill-up

Use this guide when the user wants to record a fill-up. It covers a new receipt and an older one that the user adds late. Both follow the same steps. The odometer reading decides where the fill-up belongs.

## What the user can send

Any of these:

- A photo of the pump screen. It shows the total price and the gallons.
- A photo of the car odometer.
- A photo of the receipt.
- Typed numbers.

If the user sends photos, read the numbers from them. The user may send HEIC or HEIF photos. Read them as they are.

## What you need

| Value | Where it comes from |
|---|---|
| Date | The receipt, or ask the user. Use today if the user says "today". Do not assume today for an older receipt. |
| Odometer | The odometer photo, or the user. For an older receipt, ask what it showed **at that fill-up**, not what it shows now. |
| Gallons | The pump photo, the receipt, or the user |
| Total cost | The pump photo, the receipt, or the user |
| Fuel type | Ask if it is not clear. Use `Gasoline` for regular fuel and `Gas Premium` for premium fuel. Use `Diesel` for diesel. |
| Full tank | Ask: "Did you fill the tank all the way?" Use `true` if the pump stopped by itself. |

Ask only for what you do not have. If the user uses liters or kilometers, convert to gallons and miles. Tell the user you converted. Put the original numbers in the notes.

## What you calculate

- **Price per gallon** = total cost ÷ gallons. Round to 3 decimals.
- **Distance** = this odometer − the odometer of the fill-up before it (see below).
- **MPG** = miles since the last full tank ÷ all gallons since that tank. See **Gas mileage and partial fills** below. Show it to the user. Do not store it.

Check the pump numbers. The total should equal gallons × the posted price. If the digits on a pump photo are hard to read, test the options against the total and say which one fits. Ask the user to confirm.

## Steps

1. **Get the car and the fill-ups on each side.** Run this with `execute_sql`. Put the new odometer in place of `ODOMETER`:

   ```sql
   select v.id as vehicle_id,
          p.date as previous_date, p.odometer as previous_odometer,
          n.date as next_date, n.odometer as next_odometer, n.distance_mi as next_distance
   from legacy.vehicles v
   left join lateral (
     select date, odometer from legacy.refuelings
     where odometer < ODOMETER order by odometer desc limit 1
   ) p on true
   left join lateral (
     select date, odometer, distance_mi from legacy.refuelings
     where odometer > ODOMETER order by odometer limit 1
   ) n on true
   order by v.active desc nulls last, v.created_at
   limit 1;
   ```

   If no row comes back, there is no car. Do **Step 5** of SKILL.md first. Do not save a fill-up without a car.

   If `next_odometer` is empty, this is the latest fill-up. If it has a value, this is an older one.

2. **Check for a duplicate.** Run this with the same odometer:

   ```sql
   select date, odometer, volume_gal from legacy.refuelings where odometer = ODOMETER;
   ```

   If a row comes back, tell the user and ask if this is the same fill-up. Do not insert.

3. **Check that the date and odometer agree.** The date must not be earlier than `previous_date`, or later than `next_date`. If it is, ask the user to check the date and the odometer. If there are more than 600 miles from the previous fill-up, ask if they skipped one.

4. **Show the values.** Use a small table:

   | Item | Value |
   |---|---|
   | Date | |
   | Odometer | |
   | Gallons | |
   | Price per gallon | |
   | Total cost | |
   | Miles since the fill-up before | |
   | Fuel type | |
   | Full tank | |
   | Gas mileage since last full tank | about X MPG |

   For an older fill-up, also say what changes: "The fill-up on `next_date` will change from `next_distance` miles to `next_odometer − ODOMETER` miles." This changes a saved record, so ask twice, as the safety rules require.

   Say which values you read from photos and which you assumed. Ask: "Should I save this? Reply yes to save."

5. **Wait for "yes".** Do not insert before the user says yes.

6. **Save.** Use `execute_sql` with this one statement for every fill-up. Use the `vehicle_id` from step 1. It adds the row, and it corrects the miles of the next fill-up if there is one:

   ```sql
   with new_row as (
     insert into legacy.refuelings
       (date, odometer, volume_gal, price_per_gal, total_cost, distance_mi, fuel_type, full_tank, notes, vehicle_id)
     values
       ('YYYY-MM-DD', ODOMETER, GALLONS, PRICE_PER_GAL, TOTAL_COST,
        ODOMETER - (select max(odometer) from legacy.refuelings where odometer < ODOMETER),
        'FUEL_TYPE', true, NULL, 'VEHICLE_ID')
     returning *
   ),
   later as (
     update legacy.refuelings set distance_mi = odometer - ODOMETER
     where id = (select id from legacy.refuelings where odometer > ODOMETER order by odometer limit 1)
     returning id
   )
   select new_row.*, (select count(*) from later) as later_rows_changed from new_row;
   ```

   Put the real values in. Write text values in single quotes. If a text value has a single quote, double it.

7. **Confirm.** Tell the user the fill-up was saved. Give the date, the cost, and the MPG.

## First fill-up

If there is no earlier fill-up, the statement leaves `distance_mi` empty. Tell the user the MPG will appear after the next fill-up.

## Gas mileage and partial fills

A partial fill has no MPG of its own. If the tank was not full, set `full_tank` to `false`. Tell the user the next full fill-up gives the MPG for the whole stretch.

For a full fill-up, run this before you save:

```sql
with last_full as (
  select max(odometer) as odometer from legacy.refuelings
  where full_tank and odometer < ODOMETER
)
select l.odometer as last_full_odometer,
       coalesce(sum(r.volume_gal), 0) as partial_gallons
from last_full l
left join legacy.refuelings r on r.odometer > l.odometer and r.odometer < ODOMETER
group by l.odometer;
```

**MPG** = (this odometer − `last_full_odometer`) ÷ (this gallons + `partial_gallons`). If `last_full_odometer` is empty, there is no MPG yet.

## Notes

Add a short note only when it helps. Examples: "Mostly city driving", "Road trip", or "Posted price was $4.65 before a discount". Ask the user if they want a note. Do not add personal details.
