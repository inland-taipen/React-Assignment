# CampusStore: Week 3 (live catalogue)

The CampusStore app from [Week 1](../week1/), continued. `week2/src` started as a copy of the
A5 app; the shared Expo setup (package.json, config, icons) lives in the repo root. The category and product catalogue
moves from bundled arrays to a Supabase (PostgreSQL) backend, and the app then reads it live.
It is still a browsing app: there is no cart, checkout or login.

Brief: [2.md](2.md).

## Milestones

| Tag | What's in it |
|---|---|
| `assignment-6` | Relational schema (`category` 1 → N `products`) with identity keys, constraints and RLS; controlled constraint tests. The app still uses its local arrays. |
| `assignment-7` | Seeded catalogue (6 categories, 16 products, ids resolved by category name, re-runnable without duplicates) and SQL query exercises with recorded results. |
| `assignment-8` | Read-only Data API: SELECT-only grants for `anon`/`authenticated`, one SELECT policy per table (unavailable products hidden), Postman collection and CLI checker, denied guest write. |
| `assignment-9` | Expo connected to Supabase (`utils/supabase.ts`, env vars). Home fetches categories live with loading, error and empty states, and ignores stale responses. The category screen still uses local products, aligned to the DB ids (checkpoint). |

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

## Run the app

From the repository root (the Expo setup is shared by every week):

```bash
npm install
npm run week2
```


## Security

No database password, secret key, service-role key or access token is stored in this repo.
