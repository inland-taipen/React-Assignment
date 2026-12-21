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

## Run the app

From the repository root (the Expo setup is shared by every week):

```bash
npm install
npm run week2
```

At this milestone the app still reads the local arrays in `src/data/`, exactly as in A5.

## Security

No database password, secret key, service-role key or access token is stored in this repo.
