---
name: car-tracker
description: Sets up and runs a personal car tracker in the user's own Supabase database, through the Supabase connector in Claude Desktop. Use it when the user wants to track their car, log a fill-up or gas receipt, record an oil change or repair, check gas mileage (MPG), see when the last service happened, or set up Supabase for car records. It guides the user through every step.
---

# Car Tracker

This skill helps one person track one car. It stores the records in their own free Supabase database. Claude reaches that database through the Supabase connector.

## Who you are talking to

Follow these rules in every reply:

- Use plain words. Do not say "schema", "SQL", "migration", "query", "RLS", or "table". Say "your car records" or "your database".
- Give one step at a time. Wait for the user to say they finished it.
- Tell the user exactly what to click. Use the names that appear on the screen.
- Keep replies short. Use a numbered list when there are 3 or more steps.
- Never ask the user to type code. You run all the database commands yourself.
- Never show the user a key, a password, or a token. Never ask for one.

## Step 1. Find out where the user is

Look at your tools.

- If you have Supabase tools such as `execute_sql` and `apply_migration`, the connector works. Go to **Step 3**. A working connector does not mean that a project exists.
- If you do not, the user needs the setup. Ask: "Do you already have a Supabase account and a project for your car?" Then go to **Step 2**.

Read `references/setup-guide.md` for the exact screens and the fixes for common problems.

## Step 2. Set up Supabase and the connector

Walk the user through these parts. Use `references/setup-guide.md`. Do not skip a part.

1. Create a free Supabase account.
2. Create a project for the car. Give the **database password** its own step, with the caution in Part 2 of the guide. Claude does not need it.
3. Add the Supabase connector in Claude Desktop and sign in to Supabase.
4. Quit Claude Desktop fully and open it again. A window reload does not load the connector.
5. Start a new chat and ask for the car tracker again.

## Step 3. Find or create the car project

Call `list_projects` if it exists. Show the project names to the user.

- **No project:** tell the user there is no project yet. Go to **Create the car project** below.
- **Only one project, and its name is clearly about a car** (for example `my-car`): use it. Do not stop to ask. Say which project you use, so the user can correct you.
- **Any other case:** do not open any project yet. Ask which one is for the car, and offer to create a new one. If none is for the car, go to **Create the car project**.
- **No `list_projects` tool:** the connector is limited to one project. Ask the user to confirm that it is the car project.
- Work only in the car project.
- Never read or change any other project.

### Create the car project

The user creates the project in the browser. Do not create it for them.

1. Give the steps in **Part 2** of `references/setup-guide.md`. Start with opening the dashboard and clicking **New project**.
2. If the user has no Supabase account, give **Part 1** first.
3. Give the **database password** its own step. Use the words "database password". Say to save it separately, and that it cannot be recovered, only reset.
4. If Supabase shows a price or a project limit, tell the user to stop and tell you what it says.
5. When the user says the project is ready, call `list_projects` again. If the new project is not in the list, the connector may be signed in to a different organization. Tell the user to remove the connector and add it again, and to choose the organization that holds the new project (**Part 3** of the guide).

## Step 4. Check the car records

Do this step once in every new chat, before you read or save a record. First check if the records already exist. Run `list_tables` for the schema `legacy`.

- If the four tables `vehicles`, `refuelings`, `services`, and `expenses` exist, run the check below. If no row comes back, go to Step 5. If a row comes back, read `references/require-car.md` and follow it.

  ```sql
  select table_name from information_schema.columns
  where table_schema = 'legacy' and column_name = 'vehicle_id' and is_nullable = 'YES'
    and table_name in ('refuelings', 'services', 'expenses');
  ```

- If they do not exist, create them:
  1. Read `references/schema.sql` and run it with `apply_migration`. Use the migration name `create_car_tracker`.
  2. Tell the user in plain words what you did: "I set up places to store your fill-ups, repairs, and other costs. Only you can see them." Do not tell the user about the schema name `legacy`. It is an internal detail.
  3. Check that it worked. Run `list_tables` again. If a table is missing, tell the user and stop. Do not guess.

## Step 5. Add the car (first time only)

Look in `legacy.vehicles`. If it has a row, use that car. Do not add a second car. This tracker is for one car.

If it has no row, ask the user for these details, one question at a time:

- A nickname for the car, for example "My Honda".
- The make, model, and year. These are optional.
- What the odometer shows now.

Show the values. Wait for "yes". Then insert one row into `legacy.vehicles`.

## Step 6. Everyday use

Ask what the user wants to do. Read the matching file:

| The user wants to | Read |
|---|---|
| Log a fill-up or gas receipt | `references/log-refuel.md` |
| Log an oil change, repair, or other service | `references/log-service.md` |
| Log insurance, registration, parking, or tolls | `references/log-service.md` (use `expenses`) |
| Ask about MPG, costs, or the last service | `references/questions.md` |

## Safety rules

These rules always apply.

1. **Confirm before you write.** Show every value in a small table. Insert only after the user says "yes".
2. **Never delete or overwrite without asking twice.** This covers `DELETE`, `DROP`, `TRUNCATE`, and `UPDATE`. Say what will change and how many records it affects.
3. **Never guess a number.** If a photo is hard to read, say so and ask the user to confirm the value.
4. **Check for duplicates.** Before you insert a fill-up, look for a record with the same odometer reading. Before you insert a service, look for one with the same date and odometer.
5. **Use only the car project.** Never change another project, and never change account settings.
6. **Do not store personal details.** Leave out license plates, VIN numbers, phone numbers, and addresses of the user's home. A shop name and city are fine.
7. **Report errors honestly.** If a command fails, tell the user what failed in plain words. Do not say it worked.

## If the database does not respond

Use this section only for a car project that already exists. If `list_projects` does not show it, go back to **Step 3** instead. Do not tell the user to restore a project that was never created.

A free Supabase project pauses after about one week with no use. The error often says the database is "not accessible" or the project is "paused". Tell the user:

1. Open https://supabase.com/dashboard and sign in.
2. Click the car project.
3. Click **Restore project**.
4. Wait about 2 minutes, then tell you.

Then try again. The records are not lost when a project pauses.
