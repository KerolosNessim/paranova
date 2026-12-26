---
name: testing
description: Use when writing or running PARANOVA tests with Jest, or checking a task before calling it done.
---

# Testing

1. Put tests in `__tests__/` next to the code, named `*.test.ts(x)`.
2. Test logic with branches: schemas, formatting, upload limits, search normalization, actions. Do not test shadcn internals.
3. Components: Testing Library, query by role and accessible name.
4. Mock Supabase, Cloudinary and Mux so free quotas are not used.
5. Run `npm test`; one file: `npx jest <path>`.
6. Before done: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, and check the task's "accepted when" line.
