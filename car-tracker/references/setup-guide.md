# Setup guide: Supabase and the Claude connector

Use this guide when the user has no Supabase project yet, or when the connector does not work. Give one part at a time. Wait for the user to finish each part.

Screen names change from time to time. If a button has a different name, tell the user to look for the closest match. Ask the user to describe the screen if they are stuck.

## Part 1. Create a Supabase account

1. Open https://supabase.com in a web browser.
2. Click **Start your project** or **Sign in**.
3. Sign up with GitHub, Google, or an email address. Any of the three works.
4. If Supabase asks for an organization, accept the default name. The name does not matter.

The free plan is enough. The user does not need a credit card.

## Part 2. Create the project

1. In the Supabase dashboard, click **New project**.
2. Type a project name, for example `my-car`.
3. Find the **Database password** box and click **Generate a password**. Before the user clicks **Create new project**, tell them all of this:
   - This is the **database password**. It is not the password that they use to sign in to Supabase.
   - Copy it now. Save it separately, in a password manager or a safe place.
   - **Caution:** it cannot be recovered. Supabase does not show it again. A lost password can only be reset to a new one.
   - Do not paste it into the chat. Claude does not need it.
4. Pick the region closest to the user.
5. Choose the **Free** plan if the screen asks.
6. Click **Create new project**.
7. Wait about 2 minutes until the dashboard shows the project as ready.

## Part 3. Add the Supabase connector to Claude Desktop

Supabase is an official connector for Claude. Try the directory first.

**Option A. The connector directory**

1. In Claude Desktop, open **Settings**, then **Connectors**. In some versions, the menu is named **Customize**, then **Connectors**.
2. Look for **Supabase** in the list. Click **Connect**.
3. A browser window opens. Sign in to Supabase if it asks.
4. Choose the organization that holds the car project. Click **Authorize**.

**Option B. A custom connector (use this if Supabase is not in the list)**

1. In the same **Connectors** screen, click **Add custom connector**.
2. For the name, type `Supabase`.
3. For the address, paste this:
   `https://mcp.supabase.com/mcp`
4. Click **Add**. Then click **Connect**.
5. A browser window opens. Sign in and click **Authorize**.

**Safer option: limit the connector to the car project**

This stops Claude from seeing any other Supabase project the user has. It also needs the project ID.

1. Open the car project in the Supabase dashboard.
2. Look at the address bar. It looks like `https://supabase.com/dashboard/project/abcdefghijklmnop`.
3. The project ID is the last part. In the example, it is `abcdefghijklmnop`.
4. Use this address for the custom connector, with the real ID in place:
   `https://mcp.supabase.com/mcp?project_ref=abcdefghijklmnop`

Recommend this option when the user has more than one Supabase project. If the user has only the car project, Option A is fine.

## Part 4. Restart Claude Desktop

1. Quit Claude Desktop fully. On a Mac, press Cmd+Q. On Windows, right-click the Claude icon in the taskbar and choose **Quit**. Closing the window is not enough.
2. Open Claude Desktop again.
3. Start a new chat.
4. Ask: "Set up my car tracker."

## Part 5. Check the connector

In the new chat, you should see Supabase tools such as `list_projects`, `list_tables`, `execute_sql`, and `apply_migration`. If you do, the connector works. Continue with Step 3 in the skill.

## Fixes for common problems

| What the user sees | What to do |
|---|---|
| Supabase is not in the connector list | Use Option B. |
| The sign-in page opens and then returns to Claude with no connection | Ask the user to try again. Then try Option B with the address above. Some users report that the directory version fails at the sign-in step. |
| The sign-in says the app is "not recognized" or the client is "unknown" | Remove the connector. Add it again with Option B. |
| The connector appears but Claude shows no Supabase tools | Quit Claude Desktop fully and open it again. |
| The user cannot add a connector | The plan may limit connectors. Free plans allow one custom connector. Team plans may need an owner to add it. Ask the user to check their plan or contact the owner. |
| "Database is not accessible" or "project is paused" | The project paused. Follow "If the database does not respond" in SKILL.md. |
| The user has several Supabase projects | Use the safer option with the project ID. |

## What the connector can do

Tell the user this plainly, once, before they connect:

- The connector lets Claude read and change data in the Supabase project.
- Claude asks before it changes the car records, and it shows the values first.
- The user can remove the connector at any time. Open **Settings**, then **Connectors**, and disconnect Supabase. The user can also revoke access in the Supabase dashboard.
