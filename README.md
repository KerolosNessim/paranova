# PARANOVA

Bilingual video and audio showcase for Media Academy students. Next.js, Supabase, Cloudinary, Mux, Tailwind, shadcn, GSAP.

## Setup
1. Node.js 24, then `npm install`.
2. Fill in `.env.local` (copy it from `.env.example` if missing):
   - **Supabase:** create a project; copy the URL, publishable key and secret key.
   - **Cloudinary:** cloud name, API key, API secret.
   - **Mux:** create an access token (ID and secret). The webhook secret comes after the first deploy.
3. `npm run check:env`, then `npm run dev` and open http://localhost:3000.

## Commands
`npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

## Deployment
Vercel. Add the same variables in the project settings. Details in [docs/04-plan.md](docs/04-plan.md).
