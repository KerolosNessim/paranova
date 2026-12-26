---
name: new-feature
description: Use when starting or extending a PARANOVA feature, adding a route, a Supabase query, a Server Action or an API route.
---

# Feature slice

1. Find the task in `docs/04-plan.md`; note its requirement IDs and "accepted when".
2. Read the matching guide in `node_modules/next/dist/docs/` before using a Next.js API.
3. Create only the folders needed under `src/features/<name>/`: `components/`, `queries/`, `actions/`, `schemas/`, `__tests__/`.
4. Route files in `src/app/[locale]/` only read params and render the feature.
5. Reads: Server Components. Writes: Server Actions that check the admin session, validate with the Zod schema, then revalidate the affected pages. Return `{ ok, errors }`.
6. API routes only for Cloudinary signing, Mux upload and webhook, and health. Verify the webhook signature.
7. Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.
