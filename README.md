# Fairway Give SaaS

Production-ready SaaS platform built with Next.js App Router + Supabase.

## Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (Auth + PostgreSQL)
- Vercel (frontend deployment)

## Features

- Email/password authentication
- Subscription system (monthly/yearly, fake payment activation)
- Score management (Stableford values 1-45, max 5 rolling, unique date)
- Monthly draw engine (admin-triggered, 5 random numbers, winner tiers)
- Charity selection with minimum 10% contribution
- User dashboard and admin panel

## Setup

1. Install dependencies
```bash
npm install
```

2. Configure environment variables
```bash
cp .env.example .env.local
```
Fill in:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY

3. Run SQL schema in Supabase SQL Editor
- Execute [supabase/schema.sql](supabase/schema.sql)

4. Start dev server
```bash
npm run dev
```

Open http://localhost:3000.

## Default Route Map

- / (landing)
- /signup
- /login
- /subscribe
- /dashboard
- /admin

## API Contracts

See [docs/api-contracts.md](docs/api-contracts.md).

## Production Deployment

- Deploy frontend to Vercel
- Add the same environment variables in Vercel Project Settings
- Ensure Supabase URL/keys point to production project
