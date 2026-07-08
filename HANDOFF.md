# Seedz — Development Handoff

**Date:** July 8, 2026  
**Handing off to:** Claude (or any continuing agent)  
**Owner:** Sarah Potter  
**Repo:** `Seedz` — personal seed inventory app

---

## 1. What this project is

**Seedz** is a Next.js + Supabase app for tracking a personal seed packet collection. Users can:

- Log seed packets (plant, variety, source, quantity, storage, provenance)
- Browse grower/company catalogs with germination metadata
- Share a public catalog on their profile
- Import seed data from vendor websites (in progress)

The UI uses a **hand-drawn / stationery aesthetic** (wobbly borders, Kalam + Patrick Hand fonts, design tokens in `app/globals.css` and `lib/design-tokens.ts`). Do not introduce arbitrary colors — use existing CSS variables (`--color-pencil`, `--color-primary-500`, `--color-postit`, `--color-support-*`, etc.).

---

## 2. Sarah's immediate goal

Sarah has a **physical stack of seed packets** she wants to add quickly. The priority is **importing seed info from many vendors**, not building a separate "quick add" form.

**Desired import flow (in priority order):**

1. **Search by name in-app** (default) — pick plant → source → variety; variety field searches the shared catalog and live vendor catalogs
2. **Paste product URL** (backup) — small unobtrusive link at the bottom of the Identity & Source card; opens a popover with URL input
3. **Future:** LLM-based extraction for pages without structured data

**Sarah's vendors** (packets on hand from all of these):

| Vendor | Domain | Adapter |
|--------|--------|---------|
| Baker Creek | `rareseeds.com` | `bakercreek` (custom HTML scraper) |
| Johnny's Selected Seeds | `johnnyseeds.com` | `generic` (seeded in DB) |
| Botanical Interests | `botanicalinterests.com` | `shopify` |
| Eden Brothers | `edenbrothers.com` | `shopify` |
| Floret | `shop.floretflowers.com` | `shopify` |
| Jig-Bee Flower Farm | `jig-bee.com` | `shopify` |
| New Earth Seeds | `newearthseeds.com` | `shopify` |
| Three Brothers Blooms | `threebrothersblooms.com` | `generic` |
| Saved / traded / gifted | n/a | manual entry via `SourceAutocomplete` |

Also seeded but not in Sarah's list: **Seed Savers Exchange** (`seedsavers.org`).

---

## 3. Tech stack & constraints

| Layer | Choice |
|-------|--------|
| Framework | **Next.js 16.2** (App Router) — read `node_modules/next/dist/docs/` before writing Next code; APIs differ from training data |
| React | 19 |
| DB / Auth / Storage | Supabase (Postgres + RLS + `packet-photos` bucket) |
| Styling | Tailwind v4 + custom design tokens |
| Validation | Zod (`lib/validations/index.ts`) |
| Scraping | Cheerio, server-side only (`lib/scraping/`) |
| Rules | See `AGENTS.md` — this is "not the Next.js you know" |

**Env vars** (`.env.local`):

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

Supabase project ref (from `supabase/.temp/project-ref`): `hceddvggyvjzwrwnkltr`

---

## 4. Architecture — seed import pipeline

```mermaid
flowchart TD
  user[User adds packet] --> plant[1. Plant name]
  plant --> source[2. Source / grower]
  source --> variety[3. Variety field]
  variety --> sharedSearch[searchCatalogAction - shared DB catalog]
  sharedSearch -->|match| prefill[Prefill form via handleCatalogSelect]
  variety --> liveSearch[searchVendorProductAction - live vendor]
  liveSearch -->|Baker Creek / Shopify| scrapeLive[scrapeVendorProductAction]
  scrapeLive --> prefill
  user -->|backup| urlPaste[CatalogUrlImportLink popover]
  urlPaste --> lookup[lookupCatalogUrlAction]
  lookup -->|in DB| prefill
  lookup -->|unknown URL| scrapeUrl[scrapeProductByUrl]
  scrapeUrl --> grower[findOrCreateGrowerForUrl]
  grower --> catalogUpsert[Insert catalog_entries + variety]
  catalogUpsert --> prefill
  prefill --> save[saveSeedPacketAction]
```

**Core save path:** [`lib/actions/index.ts`](lib/actions/index.ts) → `saveSeedPacketAction`

On save it:
1. Validates with `seedPacketSchema`
2. Finds or creates `varieties` row by `(common_name, variety_name)`
3. Upserts `catalog_entries` if grower + scraped URL or existing `catalog_entry_id`
4. Inserts/updates `seed_packets`
5. Imports vendor image into `packet-photos` storage (server-side fetch)
6. Replaces `provenance_events`

---

## 5. What's implemented (this session)

### Scraping infrastructure (`lib/scraping/`)

| File | Purpose |
|------|---------|
| [`vendors.ts`](lib/scraping/vendors.ts) | Registry of 8 vendors + hostname/name alias resolution |
| [`bakercreek.ts`](lib/scraping/bakercreek.ts) | Baker Creek search + product page scrape |
| [`shopify.ts`](lib/scraping/shopify.ts) | Shopify `suggest.json` search + `products/<handle>.json` extract |
| [`generic.ts`](lib/scraping/generic.ts) | JSON-LD Product + Open Graph + regex heuristics fallback |
| [`types.ts`](lib/scraping/types.ts) | `ScrapedProductSummary`, `ScrapedProductDetails` |

### Server actions

| Action | File | Status |
|--------|------|--------|
| `searchCatalogAction` | `lib/actions/catalog.ts` | Shared catalog search; filters by grower + variety/product name; optional plant name |
| `searchVendorProductAction` | `lib/actions/scraping.ts` | Routes to Baker Creek or Shopify adapters |
| `scrapeProductByUrl` | `lib/actions/scraping.ts` | Per-vendor adapter + generic fallback |
| `lookupCatalogUrlAction` | `lib/actions/index.ts` | DB lookup OR scrape → create grower/variety/catalog → redirect `?catalog=<id>` |
| `findOrCreateGrowerForUrl` | `lib/actions/growers.ts` | Match by hostname/name or insert `pending` grower |
| `suggestGrowerAction` | `lib/actions/growers.ts` | User-submitted vendor from source autocomplete |

### UI components

| Component | Purpose |
|-----------|---------|
| [`SeedPacketForm.tsx`](components/inventory/SeedPacketForm.tsx) | Main form; flow is Plant → Source → Variety |
| [`CatalogVarietySearch.tsx`](components/inventory/CatalogVarietySearch.tsx) | Variety field with debounced shared-catalog search (when source is a grower) |
| [`CatalogUrlImportLink.tsx`](components/inventory/CatalogUrlImportLink.tsx) | Small text link + popover at bottom of Identity card (new packets only) |
| [`PlantNameAutocomplete.tsx`](components/inventory/PlantNameAutocomplete.tsx) | `plant_species` reference data |
| [`SourceAutocomplete.tsx`](components/inventory/SourceAutocomplete.tsx) | Growers + "Foraged" / "Personal Harvest" + suggest-new-vendor modal |
| [`GrowerCatalogSearch.tsx`](components/inventory/GrowerCatalogSearch.tsx) | **Legacy/unused** — replaced by `CatalogVarietySearch` |
| [`CatalogUrlLookup.tsx`](components/inventory/CatalogUrlLookup.tsx) | **Legacy/unused** — replaced by `CatalogUrlImportLink` |

### Database migrations (run in order if not already applied)

| Migration | What it does |
|-----------|--------------|
| `001`–`004` | Core schema + seed data + catalog URLs |
| `005` | `growers.status` (pending/approved/rejected) |
| `006`–`008` | Catalog extras, variety lifecycle, days fields |
| `009` | RLS: authenticated users can insert/update `catalog_entries` and `varieties` |
| `010` | RLS: authenticated users can insert `growers` with `status = 'pending'` |
| `011` | Seeds 6 new approved growers (Botanical Interests, Eden Brothers, Floret, Jig-Bee, Three Brothers Blooms, New Earth) |

**Verify migrations 005–011 are applied** on the remote Supabase project. The README only documents 001–002 and is out of date.

---

## 6. Form UX (Sarah's decisions — do not regress)

### Identity & Source card order

1. **Plant name** (required)
2. **Where did you get these seeds?** (source autocomplete)
3. **Variety** — one field only:
   - If source is a known grower → `CatalogVarietySearch` (searches shared catalog as you type)
   - If Foraged / Personal Harvest / unknown → `VarietyNameAutocomplete` (free text + existing variety suggestions)
4. Live vendor search results (Baker Creek / Shopify) appear below variety when applicable
5. Acquisition type + date acquired
6. **At the very bottom:** small text "Have a product page link? Import automatically" → popover with URL field

### Do NOT

- Put a prominent URL import banner at the top of the page
- Duplicate grower + variety inputs (no separate grower dropdown in the search area)
- Use custom pink/teal/green hex colors — stick to design tokens
- Nest `<form>` inside `<form>` (caused hydration errors; `CatalogUrlImportLink` now uses `useTransition` + button)

### On catalog result select (`handleCatalogSelect`)

Must populate: plant name, variety, botanical name, crop type, life cycle, days, source/grower, provenance, `catalog_entry_id`, preview card, and vendor image (when available).

---

## 7. Known issues & open bugs

### Needs verification after latest fixes

- **Catalog selection populating form** — fixed a JSX syntax error (`/>` vs `)}`), batched provenance updates, normalized Supabase nested data. Sarah should retest: Lavender → Johnny's → type "Ellagance" → select result.
- **Hydration error** — nested form in `CatalogUrlImportLink` was removed. Should be resolved.

### Confirmed limitations

| Issue | Detail |
|-------|--------|
| **Johnny's images 403** | `johnnyseeds.com` CDN blocks hotlinking. Preview images fail; `onError` hides them. Server-side `importCatalogImage` on save may also fail. May need an image proxy API route. |
| **Sparse shared catalog** | Only ~7 pre-seeded `catalog_entries` in migrations. Most imports will come from live search or URL paste, which then grow the shared catalog. |
| **Johnny's / Three Brothers = `generic` adapter** | No live search-by-name; URL paste + generic extract only. |
| **Shopify `suggest.json` undocumented** | May be rate-limited or disabled per store. Has generic fallback. |
| **Grower `status` unused in UI** | `pending` growers show everywhere; no admin approval flow. |
| **Photos UI says "Coming Soon"** | Upload logic exists in `saveSeedPacketAction` but UX is incomplete. |
| **`parent_packet_id`** | Schema field exists; UI never sets it. |
| **README outdated** | Documents migrations 001–002 only. |

### Test packet in DB

Sarah was testing on edit page `/inventory/9ffa1a9e-13b0-4451-b52c-71b47ec9a64a/edit` (Johnny's product — possibly Statice / Pastel Mix from browser tab title).

Example catalog row that should work for search testing:

- Grower: Johnny's (`a0000000-0000-4000-8000-000000000002`)
- Variety: Ellagance Purple / Lavender
- Catalog entry id: `919a87ef-5627-491a-a818-15c0bcb50712`

---

## 8. Key files map

```
app/
  inventory/new/page.tsx          # Add packet page
  inventory/[id]/edit/page.tsx    # Edit packet page
  growers/page.tsx                # Grower directory
  growers/[slug]/page.tsx         # Grower catalog → "Add to inventory" links

components/inventory/
  SeedPacketForm.tsx              # ★ Main form — start here
  CatalogVarietySearch.tsx        # ★ Variety + catalog search
  CatalogUrlImportLink.tsx        # ★ URL import popover
  PlantNameAutocomplete.tsx
  SourceAutocomplete.tsx
  SubmitGrowerModal.tsx

lib/
  actions/index.ts                # ★ saveSeedPacketAction, lookupCatalogUrlAction
  actions/catalog.ts                # searchCatalogAction, getVarietiesByPlantAction
  actions/scraping.ts               # ★ Scraping router
  actions/growers.ts                # findOrCreateGrowerForUrl, suggestGrowerAction
  scraping/                         # ★ All vendor scrapers
  queries/index.ts                  # DB reads
  validations/index.ts              # Zod schemas

supabase/migrations/              # 001–011 (apply all)
types/database.ts                   # TypeScript types (may be stale vs migrations)
```

---

## 9. Git state

**Branch:** appears to be on `main` or a feature branch with extensive **uncommitted changes**.

Last commit: `59f5fcd` — "Keep identity inputs always editable and remove edit button"

**Most of the import engine work is uncommitted**, including:

- All of `lib/scraping/`
- `lib/actions/scraping.ts`, `lib/actions/growers.ts`
- `CatalogVarietySearch.tsx`, `CatalogUrlImportLink.tsx`
- Migrations `005`–`011`
- Major edits to `SeedPacketForm.tsx`, `lib/actions/index.ts`, `lib/actions/catalog.ts`

**Do not commit unless Sarah asks.** She has explicit rules about git.

**Noise / probably ignore:**

- `bakercreek_product.html` — scrape test fixture
- `replace_colors.js`, `test_db.js`, `token baby.rtf`
- `supabase/.temp/`
- `.cursor/plans/`

---

## 10. Recommended next steps (priority order)

### P0 — Verify core loop works end-to-end

1. Confirm migrations `005`–`011` applied on Supabase
2. Test catalog search populate: Plant → Johnny's → "Ellagance" → select → all fields + preview update
3. Test URL import popover with a Baker Creek or Shopify product URL
4. Test save → packet appears in `/inventory` with correct provenance

### P1 — Fill the shared catalog

The shared catalog is the backbone for fast search. Every successful URL import or live scrape creates a `catalog_entries` row for everyone.

- Bulk-import Sarah's physical stack via URL paste (fastest path today)
- Or build a small script to scrape product URLs and upsert catalog rows

### P2 — Image proxy

Johnny's (and possibly others) block hotlinked images. Add something like:

```
app/api/catalog-image/route.ts
```

Server fetches image with appropriate headers, streams to client. Use in preview `<img>` and keep `importCatalogImage` on save.

### P3 — Improve extraction quality

- Tune `generic.ts` regex for seed-specific fields (days to maturity, seed depth, spacing)
- Add `common_name` inference from product title (e.g. "Ellagance Purple Lavender" → plant: Lavender)
- Consider LLM extraction for stubborn pages (Sarah wants this eventually)

### P4 — Live search for non-Shopify vendors

- Johnny's: would need a custom search adapter or sitemap-based approach
- Three Brothers Blooms: generic only for now

### P5 — Polish (lower priority)

- Grower `status` filtering (show `approved` in public browse, allow `pending` in personal source picker)
- "Save and add another" fast-entry loop (deprioritized by Sarah)
- Wire up photo upload UI (backend exists)
- Update README with full migration list and import docs
- Admin UI for approving `pending` growers

---

## 11. Running locally

```bash
npm install
cp .env.local.example .env.local   # fill in Supabase creds
npm run dev                         # http://localhost:3000
```

Apply all migrations `001`–`011` in Supabase SQL Editor (or `supabase db push` if using CLI linked to project).

Typecheck: `npx tsc --noEmit`

---

## 12. Design & code conventions

- **Minimize scope** — small focused diffs; don't refactor unrelated code
- **Match existing patterns** — wobbly cards, sketch inputs, server actions with `redirect()` on error
- **Server actions** use `"use server"` and Supabase server client from `lib/supabase/server`
- **Client components** marked `"use client"`; call server actions directly
- **No commits** unless Sarah explicitly requests
- Read `node_modules/next/dist/docs/` before changing Next.js patterns

---

## 13. Quick test checklist for the next agent

- [ ] `/inventory/new` — form shows Plant → Source → Variety (no duplicate grower field)
- [ ] Type Lavender, select Johnny's, type "Ellagance", pick catalog result → form populates
- [ ] Preview card shows variety, botanical name, source, "Auto-filled from catalog" badge
- [ ] No hydration errors in console
- [ ] URL import link at bottom of Identity card (new page only); popover opens upward
- [ ] Paste a Baker Creek product URL → redirects to prefilled form
- [ ] Paste a Botanical Interests Shopify URL → scrape + prefill
- [ ] Save packet → appears in inventory list
- [ ] `/growers/johnnys` → catalog browse → "Add to inventory" still works

---

## 14. Context from planning conversations

Sarah explicitly **did not want** a separate "Quick Add" lean form (that was proposed and rejected). She wants the **import infrastructure** to be robust across all her vendors, with search-by-name as default and URL paste as backup.

The physical stack includes packets from companies, saved/traded seeds, and small farm brands — the system must handle all of these, not just major catalog vendors.

---

*End of handoff. Start with `SeedPacketForm.tsx`, `lib/actions/scraping.ts`, and verifying migrations are applied.*
