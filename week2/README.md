# CampusStore: Week 3 (live catalogue)

The CampusStore app from [Week 1](../week1/), continued. `week2/src` started as a copy of the
A5 app; the shared Expo setup (package.json, config, icons) lives in the repo root. The category and product catalogue
moves from bundled arrays to a Supabase (PostgreSQL) backend, and the app then reads it live.
It is still a browsing app: there is no cart, checkout or login.

Brief: [2.md](2.md).

## Architecture

```text
Supabase project (PostgreSQL)                         Expo app (week2/src)
┌──────────────────────────────┐   HTTPS + publishable key   ┌──────────────────────────────┐
│ public.category  1 ─┐        │ ◄────────────────────────── │ utils/supabase.ts (client)   │
│ public.products  N ─┘ FK     │   GET /rest/v1/category      │ Home: categories             │
│ RLS on; anon/authenticated:  │   GET /rest/v1/products      │ /category/[id]: category +   │
│ SELECT only, SELECT policies │      ?category_id=eq.<id>    │   its products (Promise.all) │
└──────────────────────────────┘                             └──────────────────────────────┘
```

All categories and products come from Supabase. The app has no bundled catalogue data, and the
database is read-only from the app (ADD only shows an Alert).

## Project structure

```text
React-Assignment/            shared Expo setup: package.json, app.config.js, tsconfig, icons, .env
week2/
  2.md                       assignment brief
  .env.example               blank EXPO_PUBLIC_ placeholders (copy to ../.env)
  database/
    schema.sql               A6 tables, constraints, RLS
    constraint_tests.sql     A6 controlled failure tests
    seed.sql                 A7 categories + products
    queries.sql              A7 query exercises
    permissions.sql          A8 grants + SELECT policies + verification
    availability_test.sql    A8 is_available demo
    empty_catalogue_demo.sql A9 controlled empty response
  postman/                   A8 collection (no keys saved)
  scripts/verify-api.mjs     A8 CLI checks with the publishable key
  utils/supabase.ts          shared Supabase client + readable config error
  src/
    app/
      _layout.tsx            root Stack
      (tabs)/_layout.tsx     Home / Explore tabs
      (tabs)/index.tsx       Home: live categories
      (tabs)/explore.tsx
      category/[id].tsx      live category + products
    components/
      CategoryCard.tsx
      ProductCard.tsx
    types/
      category.ts            CategoryRow / Category / toCategory
      product.ts             ProductRow / Product / toProduct
  docs/test-evidence/        redacted evidence
  docs/screenshots/
```

## Milestones

| Tag | What's in it |
|---|---|
| `assignment-6` | Relational schema (`category` 1 → N `products`) with identity keys, constraints and RLS; controlled constraint tests. The app still uses its local arrays. |
| `assignment-7` | Seeded catalogue (6 categories, 16 products, ids resolved by category name, re-runnable without duplicates) and SQL query exercises with recorded results. |
| `assignment-8` | Read-only Data API: SELECT-only grants for `anon`/`authenticated`, one SELECT policy per table (unavailable products hidden), Postman collection and CLI checker, denied guest write. |
| `assignment-9` | Expo connected to Supabase (`utils/supabase.ts`, env vars). Home fetches categories live with loading, error and empty states, and ignores stale responses. The category screen still uses local products, aligned to the DB ids (checkpoint). |
| `assignment-10` | Live category screen: route id → `Promise.all` of category (`eq` + `maybeSingle`) and products (`eq('category_id')`), with distinct loading, error, not-found and empty states and stale-response guards. Odd grids get a layout-only spacer cell. Local catalogue files removed. |

## Database schema (Assignment 6)

SQL: [database/schema.sql](database/schema.sql). Constraint tests:
[database/constraint_tests.sql](database/constraint_tests.sql).

```text
category                                products
─────────────────────────────           ───────────────────────────────────────
id          bigint  PK, identity  ◄──┐  id            bigint   PK, identity
name        text    not null, unique └─ category_id   bigint   not null, FK → category.id
image       text    not null            name          text     not null
created_at  timestamptz default now()   image         text     not null
                                        quantity      text     not null   (pack size)
                                        price         numeric(10,2) not null, check (price >= 0)
                                        is_available  boolean  not null default true
                                        created_at    timestamptz default now()
                                        unique (category_id, name)
```

### The one-to-many relationship

- One category has **many** products; each product belongs to **exactly one** category.
- `products.category_id` is a **foreign key** to `category.id`. It is `not null`, so a product
  can't exist without a category, and Postgres rejects an id that isn't in `category`. Orphaned
  products can't exist.
- The key is `on delete restrict`: you can't delete a category that still has products.
  Move or delete those products first.
- Ids are `generated always as identity`. The database picks them, so the app and the seed
  scripts never hard-code or guess an id.
- `price` is `numeric(10,2)`: exact rupees and paise, with no floating-point rounding, and the
  check constraint rejects negative values. `quantity` is text because it is a pack-size
  description ("Pack of 5", "750 ml"), not a number to calculate with.
- `unique (category_id, name)` stops the same product being listed twice in one category,
  so running the seed script twice can't duplicate rows.
- RLS is **enabled** on both tables and there are **no write policies**. With RLS on and no
  policy, the public API sees no rows. Read-only policies are added in Assignment 8.

### Set up your own Supabase project

1. Create a free project at supabase.com. Use your own development project, not the
   instructor's.
2. In **Project Settings → Data API**, check that the Data API is enabled and that the
   `public` schema is exposed. If the project asks, turn off automatic exposure of new
   tables: Assignment 8 grants access to the two catalogue tables explicitly.
3. Open **SQL Editor**, paste [database/schema.sql](database/schema.sql) and run it once.
   (It uses `if not exists`, so running it again creates nothing new.)
4. In **Table Editor**, check that `category` and `products` exist and show **RLS enabled**.
5. Run [database/constraint_tests.sql](database/constraint_tests.sql). Every `NOTICE` should
   start with `OK:`. The tests undo their own rows.

### Constraint test evidence

Output from running `constraint_tests.sql` on a fresh copy of the schema:

```text
NOTICE:  OK: negative price rejected -> new row for relation "products" violates check constraint "products_price_nonnegative"
NOTICE:  OK: invalid category rejected -> insert or update on table "products" violates foreign key constraint "products_category_id_fkey"
NOTICE:  OK: null category name rejected -> null value in column "name" of relation "category" violates not-null constraint
NOTICE:  OK: product without category rejected -> null value in column "category_id" of relation "products" violates not-null constraint
NOTICE:  OK: duplicate category name rejected -> duplicate key value violates unique constraint "category_name_key"
NOTICE:  OK: referenced category delete blocked -> update or delete on table "category" violates foreign key constraint "products_category_id_fkey" on table "products"
 generated_id |            name
--------------+-----------------------------
            2 | Identity test (rolled back)
 table_name | rls_enabled
------------+-------------
 category   | t
 products   | t
```

Afterwards both tables still have 0 rows.

## Seed data and SQL (Assignment 7)

SQL: [database/seed.sql](database/seed.sql) and [database/queries.sql](database/queries.sql).

### What gets seeded

| Category | Products | Count |
|---|---|---:|
| Stationery | Spiral Notebook, Blue Gel Pens, Sticky Notes | 3 (odd, for the grid test) |
| Snacks | Masala Instant Noodles, Butter Cookies Tin, Roasted Salted Peanuts, Oats and Honey Energy Bar | 4 |
| Study Gear | Geometry Box, USB Flash Drive 32 GB, Scientific Calculator | 3 |
| Bottles | Insulated Steel Bottle, Hot and Cold Lunch Flask, Collapsible Silicone Bottle | 3 |
| Room Essentials | Extension Board, Twin Bell Alarm Clock, LED Desk Lamp | 3 |
| Lab Essentials | none yet (a real category that is deliberately empty) | 0 |
| **Total** | | **16** |

- The 10 A5 products keep their names, prices, pack sizes and photos. 6 products are new.
- Photos for the A5 items are the Wikimedia Commons photos stored in
  [`week1/assets`](../week1/assets) and served from GitHub over HTTPS. The 6 new products use
  **temporary** placeholder PNGs from `placehold.co`, marked `-- TEMPORARY photo` in the SQL.
- `category_id` is never typed as a number. Each product row names its category, and the insert
  joins on `category.name` to get whatever id the database generated.
- **No duplicate seeds.** Categories use `on conflict (name) do nothing` and products use
  `on conflict (category_id, name) do nothing`. A second run prints `INSERT 0 0` and changes
  nothing.

### Manual and batch insertion

1. **Batch (SQL Editor):** run `seed.sql`. It inserts the 6 categories and the product batch.
2. **Manual (Table Editor):** "Sticky Notes" (Stationery, "4 pads x 100 sheets", ₹120) is the
   row added by hand: open `products` → Insert row, fill in name, image, quantity, price and the
   Stationery `category_id`. It is also listed in `seed.sql` so the catalogue can be rebuilt,
   but the unique `(category_id, name)` key means it is never stored twice, whichever way it
   was added first.

Recommended order in a new project: `schema.sql` → `seed.sql` → `constraint_tests.sql`. The
constraint tests use up a few identity values when they roll back, so running them after the
seed keeps the category ids at 1–6.

### Query results

Recorded on the seeded catalogue. Ids are the ones my project generated. Yours can differ, which
is why the queries look ids up by name.

| Query | Result |
|---|---|
| Q1 All categories / all products | 6 categories; 16 products |
| Q2 Products in Snacks | Butter Cookies Tin, Masala Instant Noodles, Oats and Honey Energy Bar, Roasted Salted Peanuts (4) |
| Q3 `name ilike '%bottle%'` | Collapsible Silicone Bottle, Insulated Steel Bottle (2) |
| Q4a Price < ₹100, cheapest first | Masala Instant Noodles ₹14, Roasted Salted Peanuts ₹40, Blue Gel Pens ₹50, Oats and Honey Energy Bar ₹60, Spiral Notebook ₹85 (5) |
| Q4b All by ascending price | ₹14 (Noodles) first … ₹695 (Scientific Calculator) last, 16 rows |
| Q5 Products JOIN category | 16 rows, each with its category name |
| Q6 Count per category (LEFT JOIN) | Stationery 3, Snacks 4, Study Gear 3, Bottles 3, Room Essentials 3, **Lab Essentials 0** |
| Q7 Targeted image update | `UPDATE 1`: only LED Desk Lamp (id 14) now has the `…LED+Desk+Lamp+(updated)` image; the verify query returns exactly 1 row |

The update in Q7 is matched by the product's unique (category, name) pair, so it can only ever
touch one row. There are no bulk updates or deletes anywhere in the scripts.

## Secure Data API (Assignment 8)

SQL: [database/permissions.sql](database/permissions.sql) and
[database/availability_test.sql](database/availability_test.sql). Postman:
[postman/CampusStore.postman_collection.json](postman/CampusStore.postman_collection.json).
CLI checker: [scripts/verify-api.mjs](scripts/verify-api.mjs).

### Which keys go where

| Value | Where it lives | Why |
|---|---|---|
| Project URL `https://<ref>.supabase.co` | app (root `.env` → `EXPO_PUBLIC_SUPABASE_URL`), Postman | Just the address of the API. Not a secret. |
| Publishable key (anon) | app (`EXPO_PUBLIC_SUPABASE_KEY`), Postman `apikey` header | Identifies the caller as the `anon` role and nothing more. It is visible in the app bundle, so what it can do is limited by grants and RLS. |
| Secret / service-role key | **nowhere in this repo or the app** | Bypasses RLS and every policy. Anyone who unzips the app could read it and rewrite every price. |
| Database password | **nowhere in this repo or the app** | A direct Postgres login, including as owner. The app never talks to Postgres directly. |

### Three layers, all required

1. **Table exposure:** the Data API serves the `public` schema (Project Settings → Data API).
   That only makes `category` and `products` *addressable* at `/rest/v1/...`.
2. **Operation privileges (GRANT):** decide *which operations* a role may attempt.
   `anon` and `authenticated` have **only SELECT** on both tables. Supabase's default "ALL"
   grant is revoked first. With no UPDATE privilege, Postgres refuses a PATCH before it looks
   at a single row.
3. **Row policies (RLS):** decide *which rows* an allowed operation sees.
   `category`: every row (`using (true)`). `products`: only `is_available = true`.
   There are no INSERT, UPDATE or DELETE policies.

A SQL Editor query does **not** prove public access: the editor runs as an admin role that
bypasses RLS. Public access is only proven by calling the REST API with the publishable key
(Postman), or by `set local role anon` inside a transaction.

### Verified privileges and policies

Output of the verify queries at the end of `permissions.sql`, run twice. The second run
replaced the policies instead of duplicating them:

```text
    grantee    | table_name | privileges
---------------+------------+------------
 anon          | category   | SELECT
 authenticated | category   | SELECT
 anon          | products   | SELECT
 authenticated | products   | SELECT

     role      |       tbl       | can_select | can_insert | can_update | can_delete
---------------+-----------------+------------+------------+------------+------------
 anon          | public.category | t          | f          | f          | f
 authenticated | public.category | t          | f          | f          | f
 anon          | public.products | t          | f          | f          | f
 authenticated | public.products | t          | f          | f          | f

 table_name | rls_enabled
------------+-------------
 category   | t
 products   | t

 tablename |             policyname             |  cmd   |        roles         |         qual
-----------+------------------------------------+--------+----------------------+-----------------------
 category  | Public can read categories         | SELECT | {anon,authenticated} | true
 products  | Public can read available products | SELECT | {anon,authenticated} | (is_available = true)
```

As `anon` (`set local role anon`): 6 categories and 16 products are readable, and both
`update products set price = price where id = 2` and an `insert` fail with
`ERROR: permission denied for table products`.

`availability_test.sql`: with Blue Gel Pens set to `is_available = false`, the `anon` read
of Stationery returns 2 products (Sticky Notes, Spiral Notebook). After restoring it, it
returns 3 again.

### Postman

1. Import `postman/CampusStore.postman_collection.json`.
2. On the collection → **Variables**, set `supabase_url` and `supabase_key` (the
   **publishable** key) in *Current value*. The collection sends it as the `apikey` header.
   No `Authorization` header and no privileged key are used.
3. Run the folder in order. Each request has tests, and requests 1 and 2 store a real category
   id and product id/price for the later ones.

| # | Request | Expected |
|---|---|---|
| 1 | `GET /rest/v1/category?select=id,name,image&order=id.asc` | 200, 6 categories |
| 2 | `GET /rest/v1/products?select=id,name,image,quantity,price,category_id&order=id.asc` | 200, 16 products |
| 3 | `GET /rest/v1/products?...&category_id=eq.{{category_id}}` | 200, only that category's products (Stationery: 3) |
| 4 | `GET /rest/v1/products?select=id,name,price&price=lt.100&order=price.asc` | 200, 5 products, ₹14 → ₹85 |
| 5 | `PATCH /rest/v1/products?id=eq.{{product_id}}` body `{"price": <same price>}` | **401**, `{"code":"42501","message":"permission denied for table products"}` |
| 6 | `GET /rest/v1/products?select=id,name,price&id=eq.{{product_id}}` | 200, price unchanged |

The same checks from the command line, run from the repo root with the root `.env`:

```bash
node --env-file=.env week2/scripts/verify-api.mjs
```

Save redacted results and screenshots in [docs/test-evidence/](docs/test-evidence/). Blur
or crop the key and the project ref, and never export a Postman environment with values
filled in.

## Live Home categories (Assignment 9)

### Setup

1. Install dependencies from the **repo root**: `npm install`. `@supabase/supabase-js` is
   in the shared `package.json`.
2. From the repo root: `cp week2/.env.example .env`, then fill in your project URL and
   **publishable** key. Expo reads `.env` from the project root, and the root `.gitignore`
   ignores it.
3. `npm run week2`. Restart Expo after changing `.env`, because `EXPO_PUBLIC_` values are
   inlined at bundle time.

```text
EXPO_PUBLIC_SUPABASE_URL=      # https://<ref>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=      # publishable key only
```

### How it works

- [utils/supabase.ts](utils/supabase.ts) reads both variables and creates one shared
  client. If either is missing, or the URL isn't `https://` (or a local `http://localhost`
  stack), it exports `supabase = null` and a readable `supabaseConfigError` instead of
  throwing. Home shows that message in its error box, so the app doesn't crash.
  Sessions are turned off because the app has no login.
- [src/types/category.ts](src/types/category.ts) holds `CategoryRow` (the DB shape,
  `id: number`), `Category` (the app shape, `id: string`) and `toCategory`, which converts the
  numeric id to a string. Route params are always strings (`/category/3` gives `"3"`), so
  storing string ids keeps navigation and comparisons consistent.
- Home ([src/app/(tabs)/index.tsx](src/app/(tabs)/index.tsx)):
  - `useEffect(..., [attempt])` runs once per mount. `attempt` only changes when the user
    presses **Try again**.
  - The query selects only `id, name, image` and orders by `id`.
  - A local `ignore` flag is set in the effect cleanup. A response that arrives after Home
    unmounts, or after a newer request started, is dropped instead of setting stale state.
  - `status` is `'loading' | 'error' | 'ready'`:
    - **loading:** spinner and "Loading categories...".
    - **error:** "Couldn't load categories" with the Supabase or network message, plus
      Try again. Missing config shows the setup message.
    - **ready with 0 rows:** "No categories yet".
    - **ready:** the same reusable `CategoryCard` grid as A5.
  - There is **no fallback to local arrays**. If Supabase fails, the error is shown.
- Search preview, Clear button, tabs and card → `/category/[id]` navigation are unchanged.

### Checkpoint limitation (fixed in A10)

The category screen still reads products from `src/data/products.ts`. Those local records now
use the seeded database category ids (`'1'`–`'6'`) instead of A5's slugs (`'snacks'`), so
tapping a live category opens the matching local products. If your project generated
different ids, check them with `select id, name from public.category order by id;` and
update `src/data/categories.ts` and `src/data/products.ts`. A category added in the database
opens as "Category not found" until A10.

### Tests

| # | Scenario | How | Expected |
|---|---|---|---|
| 1 | Live categories | `npm run week2` with a valid `.env` | Spinner, then the 6 seeded categories |
| 2 | Edit without rebuilding | In Table Editor rename "Snacks" to "Snacks & Drinks" or change its image, then reload Home | New name/image shows; no source change. Rename it back. |
| 3 | Missing config | Empty `EXPO_PUBLIC_SUPABASE_KEY` in `.env`, restart Expo | "Couldn't load categories" + "Supabase is not configured..." and no crash |
| 4 | Failed request | Wrong key (e.g. add a character), or airplane mode | Error box with the API/network message and Try again |
| 5 | Empty catalogue | Run step 1 of [database/empty_catalogue_demo.sql](database/empty_catalogue_demo.sql), reload | "No categories yet". Then run step 3 to restore. |
| 6 | Regression | Type in search, Clear, switch tabs, open Stationery, Back | All work as in A5 |

The queries Home sends were checked with the CLI checker against a local Postgres with
the same schema, seed, grants and RLS: 6 categories in id order, all readable as `anon`.

## Live product catalogue (Assignment 10)

### Data flow on `/category/[id]`

1. `useLocalSearchParams<{ id: string }>()` reads the route id.
2. If the id isn't a positive whole number (e.g. `/category/snacks`), the screen shows
   **Category not found** without sending a request.
3. Otherwise two independent queries run together with `Promise.all`:
   - `from('category').select('id, name, image').eq('id', id).maybeSingle()` returns one row,
     or `null` when the id doesn't exist. `maybeSingle` turns "0 rows" into `null` instead
     of an error, the server-side version of A5's `categories.find`.
   - `from('products').select('id, name, image, category_id, quantity, price').eq('category_id', id).order('id')`
     is filtered **by the database**, the server-side version of A5's `products.filter`.
     Only that category's rows are downloaded.
4. Rows are normalised by `toCategory` / `toProduct`: ids become strings, `price` becomes a
   `number`, and `categoryId` is now `category_id` everywhere.

### States

| Status | When | Shows |
|---|---|---|
| `loading` | request in flight | spinner + "Loading products..." |
| `error` | missing config, API error, network failure | "Couldn't load this category", the message, Try again |
| `not-found` | non-numeric id, or `maybeSingle` returned `null` | "Category not found" + Back to Home |
| `ready`, 0 products | real category, no rows | header with "0 products" + "No products yet" |
| `ready`, products | real category with rows | header (photo, name, count) + 2-column grid |

- **Route changes:** the request depends on `[id, attempt]`. When the id changes, the screen
  clears the old category and products and goes back to `loading` during render, so the
  previous category never flashes.
- **Stale responses:** each effect run has its own `ignore` flag, set by the cleanup. A slow
  response for the previous id (or after Back) is dropped.

### Grid

- `FlatList` with `numColumns={2}`, `keyExtractor={(item) => item.id}` (unique string DB ids)
  and `columnWrapperStyle` spacing.
- **Odd counts:** the list gets one extra `{ id: 'layout-spacer', spacer: true }` item,
  rendered as an empty `View` 48% wide. The last real card keeps its width instead of
  stretching. The spacer exists only in the UI: it isn't a `Product`, is never saved, and
  the header count uses `products.length`, so it excludes the spacer.
- `ProductCard` is unchanged apart from its `Product` type import. ADD still shows the
  product-specific "Cart is coming soon" Alert. There is no cart state, counter, login or
  persistence.

### Removed

`src/data/categories.ts` and `src/data/products.ts` are deleted, and no file imports them.
Every category and product now comes from Supabase.

### Test scenarios

| # | Scenario | Steps | Expected |
|---|---|---|---|
| 1 | Matching products | Open each category | Only its own products (Stationery 3, Snacks 4, Study Gear 3, Bottles 3, Room Essentials 3) |
| 2 | Odd-count grid | Open Stationery (3) | Third card is half width, beside an empty cell; header says "3 products" |
| 3 | Valid empty category | Open Lab Essentials | "0 products" + "No products yet" (or add a temporary test category in Table Editor and delete it afterwards) |
| 4 | Unknown numeric id | Open `campusstore://category/999` (web: `/category/999`) | "Category not found", no crash |
| 5 | Non-numeric id | `/category/snacks` | "Category not found", no request sent |
| 6 | New product appears | Insert a product in Table Editor (e.g. "Safety Goggles", Lab Essentials, ₹180), go Back and reopen | It's listed; no source edit |
| 7 | Edited product | Change a product's price or image in Supabase, reopen its category | New value shows |
| 8 | Request error | Wrong key in `.env` or airplane mode | Error state with message and Try again, different from not-found and empty |
| 9 | Switching and Back | Open Snacks → Back → Bottles → Back | Each screen shows only its own data; Back returns to Home |
| 10 | Regression | Search preview, Clear, tabs, ADD | Same as A5; ADD alert names the product |

Query-level evidence (the same queries the screen sends, run with supabase-js against a
local copy of the schema, seed, grants and RLS):

```text
/category/1:   ready, 3 products (odd -> 1 spacer cell): Sticky Notes ₹120, Blue Gel Pens ₹50, Spiral Notebook ₹85 [Stationery]
/category/2:   ready, 4 products [Snacks]
/category/6:   ready, empty -> "No products yet" [Lab Essentials]
/category/999: Category not found
insert "Safety Goggles" into Lab Essentials -> /category/6: ready, 1 product
set is_available = false                   -> /category/6: ready, empty
API unreachable                            -> error: TypeError: fetch failed
```

`npx tsc --noEmit` (run from the repo root: `npm run typecheck`) passes.

### Known limitations

- Photos load from external HTTPS hosts (GitHub raw files and `placehold.co`). Without a
  network connection, or if a host is down, the card shows its pale green image background,
  but the product data still renders. The six `placehold.co` images are temporary
  placeholders.
- Data loads when a screen mounts. Changes made in Supabase appear after reopening the
  category or reloading Home (there is no realtime, which is out of scope).

### Screenshots

Save these in [docs/screenshots/](docs/screenshots/) from your own device run:
`a9-home-live.png` (live categories), `a9-error.png` (missing config),
`a10-stationery-odd.png` (3-card grid), `a10-empty.png` (Lab Essentials),
`a10-not-found.png` (`/category/999`).

## Run the app

Setup from scratch:

1. In your own Supabase project's SQL Editor, run in order: `database/schema.sql` →
   `database/seed.sql` → `database/constraint_tests.sql` → `database/permissions.sql`.
2. From the repository root (the Expo setup is shared by every week):

```bash
npm install
cp week2/.env.example .env      # then fill in the URL and the publishable key
npm run week2                   # Expo Go: scan the QR code; or press a / i / w
npm run typecheck               # TypeScript check for all weeks
```


## Security model

- The app and Postman only ever use the **publishable** key. It identifies the `anon`
  role and is safe to ship, because:
  - `anon`/`authenticated` have only SELECT on `category` and `products`.
  - RLS is on, with one SELECT policy per table (`products` only exposes `is_available` rows).
  - There are no write policies, so writes fail with `42501 permission denied` (A8 test).
- No database password, secret key, service-role key, access token or `.env` is committed.
  `.env` is git-ignored in the repo root. `week2/.env.example` has blank values only.
