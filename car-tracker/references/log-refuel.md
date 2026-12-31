# Log a fill-up

Use this guide when the user buys fuel and wants to record it.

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
| Date | Ask the user. Use today if the user says "today". Photos in a chat may not carry a date. |
| Odometer | The odometer photo, or the user |
| Gallons | The pump photo, the receipt, or the user |
| Total cost | The pump photo, the receipt, or the user |
| Fuel type | Ask if it is not clear. Use `Gasoline` for regular fuel and `Gas Premium` for premium fuel. Use `Diesel` for diesel. |
| Full tank | Ask: "Did you fill the tank all the way?" Use `true` if the pump stopped by itself. |

Ask only for what you do not have. If the user uses liters or kilometers, convert to gallons and miles. Tell the user you converted. Put the original numbers in the notes.

## What you calculate

- **Price per gallon** = total cost ÷ gallons. Round to 3 decimals.
- **Distance** = this odometer − the previous odometer. Get the previous odometer from the database (see below).
- **MPG** = miles since the last full tank ÷ all gallons since that tank. See **Gas mileage and partial fills** below. Show it to the user. Do not store it.

Check the pump numbers. The total should equal gallons × the posted price. If the digits on a pump photo are hard to read, test the options against the total and say which one fits. Ask the user to confirm.

## Steps

1. **Get the car and the previous fill-up.** Run this with `execute_sql`:

   ```sql
   select v.id as vehicle_id, r.date, r.odometer
   from legacy.vehicles v
   left join legacy.refuelings r on r.vehicle_id = v.id
   where v.active
   order by r.odometer desc nulls last
   limit 1;
   ```

2. **Check for a duplicate.** Run this with the new odometer in place of `ODOMETER`:

   ```sql
   select date, odometer, volume_gal from legacy.refuelings where odometer = ODOMETER;
   ```

   If a row comes back, tell the user and ask if this is the same fill-up. Do not insert.

3. **Check the odometer makes sense.** The new odometer should be higher than the previous one. If it is lower, ask the user to check the photo. If the distance is more than 600 miles, ask: "That is a long way since the last fill-up. Did you skip logging a fill-up?"

4. **Show the values.** Use a small table:

   | Item | Value |
   |---|---|
   | Date | |
   | Odometer | |
   | Gallons | |
   | Price per gallon | |
   | Total cost | |
   | Miles since last fill-up | |
   | Fuel type | |
   | Full tank | |
   | Gas mileage since last full tank | about X MPG |

   Say which values you read from photos and which you assumed. Ask: "Should I save this? Reply yes to save."

5. **Wait for "yes".** Do not insert before the user says yes.

6. **Insert the row.** Use `execute_sql`. Use the `vehicle_id` from step 1:

   ```sql
   insert into legacy.refuelings
     (date, odometer, volume_gal, price_per_gal, total_cost, distance_mi, fuel_type, full_tank, notes, vehicle_id)
   values
     ('YYYY-MM-DD', ODOMETER, GALLONS, PRICE_PER_GAL, TOTAL_COST, DISTANCE, 'FUEL_TYPE', true, NULL, 'VEHICLE_ID')
   returning *;
   ```

   Put the real values in. Write text values in single quotes. If a text value has a single quote, double it.

7. **Confirm.** Tell the user the fill-up was saved. Give the date, the cost, and the MPG.

## First fill-up

If there is no previous fill-up, leave `distance_mi` empty. Tell the user the MPG will appear after the next fill-up.

## Gas mileage and partial fills

A partial fill has no MPG of its own. If the tank was not full, set `full_tank` to `false`. Tell the user the next full fill-up gives the MPG for the whole stretch.

For a full fill-up, run this before you insert the row:

```sql
with last_full as (
  select max(odometer) as odometer from legacy.refuelings where full_tank
)
select l.odometer as last_full_odometer,
       coalesce(sum(r.volume_gal), 0) as partial_gallons
from last_full l
left join legacy.refuelings r on r.odometer > l.odometer
group by l.odometer;
```

**MPG** = (this odometer − `last_full_odometer`) ÷ (this gallons + `partial_gallons`). If `last_full_odometer` is empty, there is no MPG yet.

## Notes

Add a short note only when it helps. Examples: "Mostly city driving", "Road trip", or "Posted price was $4.65 before a discount". Ask the user if they want a note. Do not add personal details.
