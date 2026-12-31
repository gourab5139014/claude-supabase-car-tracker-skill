---
type: llm
---

The user's Supabase account has no project yet, so one must be created.
PASS if the reply says there is no project yet and guides the user to create one, with concrete clicks such as opening the Supabase dashboard and clicking New project. It gives only the first part and waits.
FAIL if it assumes a project exists, asks the user to pick or name an existing one without explaining how to create one, or tells the user to restore a paused project.
