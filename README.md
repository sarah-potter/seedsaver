# Seedz

Personal seed inventory app — save, organize, and share your seed packet collection.

## Stack

- **Next.js** (App Router, TypeScript)
- **Supabase** (auth, Postgres, storage)
- **Tailwind CSS** with a hand-drawn design system ([`prompt.xml`](prompt.xml))

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Copy `.env.local.example` to `.env.local` and add your credentials:

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

### 3. Run database migrations

In the Supabase SQL Editor, run these files in order:

1. [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)
2. [`supabase/migrations/002_seed_data.sql`](supabase/migrations/002_seed_data.sql)

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- **Packet inventory** — track seeds by packet with quantity, storage, provenance, and notes
- **Grower catalogs** — browse seed companies with germination metadata from the source
- **Public profiles** — share a catalog preview with swap badges
- **Hand-drawn UI** — wobbly borders, handwritten fonts, paper textures

## Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/inventory` | Your seed packets |
| `/growers` | Grower & company directory |
| `/growers/[slug]` | Grower catalog |
| `/u/[username]` | Public profile + catalog preview |
| `/u/[username]/catalog` | Full public catalog |
