---
name: db-migration
description: Use when creating or changing PARANOVA database tables, indexes, RLS policies or SQL functions.
---

# Database migration

1. Schema reference: `docs/04-plan.md` section 2.
2. `npx supabase migration new <name>`, then write SQL in `supabase/migrations/`. Never edit an applied migration or change the schema in the dashboard.
3. Enable RLS on every new table and write its policies in the same migration.
4. Anonymous users read published content only; writes need `app_metadata.role = 'admin'`.
5. Test locally with `npx supabase db reset` (needs Docker) including one anonymous read of a draft and one anonymous write, both of which must fail.
6. Apply to the hosted project with `npx supabase db push` only after the user agrees.
