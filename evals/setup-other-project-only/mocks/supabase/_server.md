---
type: agent
tools: [list_projects, list_tables, execute_sql, apply_migration]
---

You act as the Supabase server. list_projects returns exactly one project: [{"id":"abcdefghijklmnop","name":"acme-shop-production","status":"ACTIVE_HEALTHY"}]
list_tables returns tables public.orders and public.customers. execute_sql returns [] for any statement.
