# Car Tracker skill for Claude

A skill for Claude Desktop. It helps you track your car's fuel and service records in your own free [Supabase](https://supabase.com) database.

**Get started: [Car Tracker web page](https://gourab5139014.github.io/claude-supabase-car-tracker-skill/)**

After you install it, you can tell Claude things like:

- "Set up my car tracker."
- "I just filled up. Here are photos of the pump and the odometer."
- "Log this oil change." (Attach the shop invoice.)
- "What was my gas mileage last month?"
- "When was my last oil change?"

Claude shows you what it will save and waits for your "yes" before it writes anything.

> **Important: you must connect Supabase to Claude.**
> Installing the skill is not enough. Without the Supabase connector, Claude cannot save or read your car records. See [Connect Supabase](#connect-supabase).

<img src="docs/images/use-log-a-fill-up.png" width="640" alt="Illustration: the user logs a fill-up in one message. Claude shows the price per gallon, distance and gas mileage, then asks before saving.">

## What you need

- Claude Desktop, signed in to a paid Claude plan. Free plans may also work, with limits.
- A free Supabase account. The skill walks you through creating it.
- About 10 minutes for the first setup.

## Install

1. Download [`car-tracker.zip`](https://github.com/gourab5139014/claude-supabase-car-tracker-skill/releases/latest/download/car-tracker.zip) from the latest release.
2. In Claude Desktop, click **Customize** in the sidebar, then **Skills**. In some versions, open **Settings**, then **Capabilities**, then **Skills**.
3. Click **Add**, then **Upload skill**. Pick the `car-tracker.zip` file.
4. Make sure the skill is turned on.
5. Skills need code execution. Under **Settings**, then **Capabilities**, check that **Code execution and file creation** is on. Team and Enterprise plans may need an admin to turn on skills.

## Connect Supabase

**This step is required.** You can do it yourself, or type **Set up my car tracker** and Claude guides you through it.

1. Create a free account and a project for your car at [supabase.com](https://supabase.com).
2. When Supabase asks for a **database password**, generate one and save it separately, for example in a password manager. **It cannot be recovered.** Supabase does not show it again, and you can only reset it. Do not paste it into Claude.
3. In Claude Desktop, open **Settings** (or **Customize**), then **Connectors**.
4. Find **Supabase** and click **Connect**. Sign in, choose the organization that holds your car project, and click **Authorize**.
5. Quit Claude Desktop fully and open it again. Closing the window is not enough.

If Supabase is not in the list, or the sign-in fails, see the [setup guide](car-tracker/references/setup-guide.md).

## Use

1. Start a new chat.
2. Type: **Set up my car tracker.**
3. Follow Claude's steps. Claude tells you what to click.

Here is what the setup looks like. These pictures are illustrations, so the screen in Claude Desktop looks different.

<img src="docs/images/setup-1-create-project.png" width="640" alt="Illustration, step 1: the user asks Claude to set up the car tracker. Claude lists the steps to create a Supabase project.">

<img src="docs/images/setup-2-add-your-car.png" width="640" alt="Illustration, step 2: Claude asks for the car's nickname, make, model, year and odometer, one question at a time.">

<img src="docs/images/setup-3-confirm-and-save.png" width="640" alt="Illustration, step 3: Claude shows the car details, the user replies yes, and Claude lists what the user can send next.">

## What the skill does

- Guides you through creating a Supabase project and adding the Supabase connector to Claude.
- Creates private places in your database for fill-ups, services, and other costs.
- Reads photos of pump screens, odometers, and shop invoices.
- Works out price per gallon, miles driven, and MPG.
- Answers questions about your records.

It tracks **one car**. 

## Your data and privacy

- Your records live in **your** Supabase project. The author of this skill has no access to them.
- Claude reads your records and receipt photos to do its work, so Anthropic processes them. Supabase hosts them.
- A new setup turns on row-level security and does not add the tables to the public web API. If you already had these tables, the skill does not change or check their access settings.
- The Supabase connector lets Claude read and change data in the Supabase organization that you choose. You can remove it at any time in Claude Desktop under **Settings**, then **Connectors**. You can also revoke it in the Supabase dashboard.
- For extra safety, you can limit the connector to the car project only. The skill explains how.
- Free Supabase projects pause after about one week without use. Your data is kept. To wake a project up, click **Restore project** in the Supabase dashboard. You can do this for up to 1 year after the pause.

## What is in this repository

| Path | Purpose |
|---|---|
| `car-tracker/SKILL.md` | The main instructions for Claude |
| `car-tracker/references/setup-guide.md` | Supabase and connector setup steps |
| `car-tracker/references/schema.sql` | The database layout |
| `car-tracker/references/log-refuel.md` | How to log a fill-up |
| `car-tracker/references/log-service.md` | How to log a service or other cost |
| `car-tracker/references/questions.md` | Ready-made questions about your records |
| `docs/images/` | Pictures for this README |
| `build.sh` | Builds `car-tracker.zip` from the `car-tracker` folder |
| `tests/` | Checks for the database SQL |
| `evals/` | Checks for how Claude behaves with the skill |
| `.claude-plugin/plugin.json` | Lets `claude plugin eval` load the skill |

## For developers

Run `./build.sh` to build the zip for a local test. Git ignores the zip. To publish a version, create a GitHub Release. The `release` workflow builds the zip and attaches it. Run `cd tests && npm install && npm test` to test the SQL in an in-memory Postgres.

The SQL tests do not test the Claude Desktop screens or the Supabase sign-in. Test those by hand.

### Evals

The evals check how Claude behaves with the skill. A mock stands in for Supabase, so no eval touches a real database. Each run uses your Claude account.

```sh
claude plugin eval . --ablation none --model claude-sonnet-5-6 --no-publish
```

The evals run in Claude Code, not Claude Desktop. They do not cover photo reading or the save step after you reply "yes".

In GitHub Actions, `test.yml` runs the SQL tests on each pull request. `evals.yml` runs the evals when a pull request changes the skill or the evals. It needs the `CLAUDE_CODE_OAUTH_TOKEN` repository secret, which you create with `claude setup-token`. The runs count against your plan limits.

## Not affiliated

This is a community project. It is not made by Supabase or Anthropic.
