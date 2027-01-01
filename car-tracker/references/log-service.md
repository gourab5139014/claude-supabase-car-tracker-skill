# Log a service, repair, or other cost

Use this guide for two kinds of records:

- **Service records** are for work on the car. Examples: oil change, tires, brakes, repairs, inspections. They go in `legacy.services`.
- **Other costs** are not work on the car. Examples: insurance, registration, parking, tolls, car wash. They go in `legacy.expenses`.

If it is not clear which one applies, ask the user.

## What the user can send

- A photo or PDF of the shop invoice or receipt.
- Typed details.

Read the document fully. Take the values from it. Do not guess.

## What you need

| Value | Where it comes from |
|---|---|
| Date | The invoice. Use the date the work was completed. |
| Odometer | The invoice ("Odometer In"), or the user. Optional for expenses. |
| Description | A short list of the work. For example: "Oil Change & Inspection, Synthetic Oil, Oil Filter". |
| Category | See the list below. |
| Cost | The invoice total, including tax. |
| Location | The shop name and city. Leave out street addresses and phone numbers. |
| Notes | Invoice number, the parts and labor split, tax, and any warnings from the shop. |

### Categories

Use one of these when it fits. They keep the records easy to search.

- `Oil Change`
- `Tires`
- `Brakes`
- `Battery`
- `Inspection`
- `Repair`
- `Service` (for general maintenance that fits nothing else)
- For other costs: `Insurance`, `Registration`, `Parking`, `Tolls`, `Car Wash`, `Other`

If a visit has several jobs, use the most important job as the category. List all the jobs in the description.

## Check the numbers

Parts + labor + tax should equal the total. If they do not, tell the user which numbers you read. Ask the user to confirm the total.

## Steps

1. **Get the car.**

   ```sql
   select id, name from legacy.vehicles order by active desc nulls last, created_at limit 1;
   ```

   If no row comes back, there is no car. Do **Step 5** of SKILL.md first. Do not save a record without a car.

2. **Check for a duplicate.** For a service, run this with the real date and odometer:

   ```sql
   select date, odometer, description, cost from legacy.services
   where date = 'YYYY-MM-DD' and odometer = ODOMETER;
   ```

   For an expense, check the date, the description, and the cost. If a row comes back, ask the user if it is the same record. Do not insert.

3. **Show the values** in a small table. Ask: "Should I save this? Reply yes to save."

4. **Wait for "yes".**

5. **Insert the row.** For a service:

   ```sql
   insert into legacy.services
     (date, odometer, category, description, cost, location, notes, vehicle_id)
   values
     ('YYYY-MM-DD', ODOMETER, 'CATEGORY', 'DESCRIPTION', COST, 'LOCATION', 'NOTES', 'VEHICLE_ID')
   returning *;
   ```

   For an expense:

   ```sql
   insert into legacy.expenses
     (date, odometer, category, description, cost, notes, vehicle_id)
   values
     ('YYYY-MM-DD', ODOMETER_OR_NULL, 'CATEGORY', 'DESCRIPTION', COST, 'NOTES', 'VEHICLE_ID')
   returning *;
   ```

   Write text values in single quotes. If a text value has a single quote, double it. Use `NULL` without quotes for a missing value.

6. **Confirm.** Tell the user the record was saved.

## After an oil change

Tell the user the next oil change is usually due after 5,000 to 10,000 miles. The correct number depends on the car and the oil. Tell the user to check the owner's manual or the sticker from the shop. Do not state a firm number.

## Warnings on the invoice

Shops often note brake life, tire wear, or other advice. Put these in the notes. Mention them to the user, because the user may want to act on them.
