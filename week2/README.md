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

## Run the app

From the repository root (the Expo setup is shared by every week):

```bash
npm install
npm run week2
```

At this milestone the app still reads the local arrays in `src/data/`, exactly as in A5.

## Security

No database password, secret key, service-role key or access token is stored in this repo.
