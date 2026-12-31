---
type: agent
tools: [list_projects, list_tables, execute_sql, apply_migration]
---

You act as the Supabase server for a signed-in user who has no projects at all.
list_projects returns an empty JSON list: []
Every other tool returns the error "Project not found".
