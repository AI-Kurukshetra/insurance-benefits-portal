# BeamCare Insurance Benefits Portal

Digital-first employee benefits platform for dental, vision, life, and supplemental coverage. Built on Next.js App Router + Supabase.

## Quick Start

1. Install dependencies
```
npm install
```

2. Create env file
```
cp .env.example .env.local
```

3. Add Supabase credentials in `.env.local`

4. Run migrations and seeds
- Run `database/migration_v1.sql` in Supabase SQL editor
- Run `database/seed/01_seed_plans.sql`
- Run `database/seed/02_seed_providers.sql`
- Run `database/seed/03_seed_demo_users.sql`

5. Start dev server
```
npm run dev
```

## Scripts
- `npm run dev` - local dev server
- `npm run build` - production build
- `npm run lint` - lint
- `npm run type-check` - TS type check
- `npm run test:e2e` - Playwright tests

## Demo Accounts
- Member: `bacancyuser@bacancy.com` / `B@cancy2024`
- Admin: `admin@beamcare.com` / `Admin@2024`
- Employer: `hr@bacancy.com` / `HR@2024`

## 3-Minute Judge Demo
1. Visit `/` and open Plans
2. Select a plan and open plan detail
3. Login as Member
4. Go to Dashboard and show wellness + billing tiles
5. Open Claims and submit a new claim (wizard)
6. Open a claim detail and download EOB PDF
7. Open Digital ID Card and show QR flip
8. Open Notifications and show realtime banner
9. Open Documents and upload a file
10. Switch to Admin and review a claim

## Architecture
- App Router with role-based middleware guards
- Supabase Auth + Postgres + Storage + Realtime
- React Query for client-side data
- Server Actions for secured mutations

## Deployment
- Optimized for Vercel
- Add env vars from `.env.example`

## Notes
- Supabase `policy-docs`, `claim-docs`, and `avatars` buckets required
- RLS policies are defined in `database/migration_v1.sql`
