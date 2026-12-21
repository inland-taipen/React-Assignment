-- CampusStore — Assignment 6: relational schema
-- Run once in the Supabase SQL Editor of your own development project.
-- "if not exists" makes a second run a no-op instead of a duplicate creation.
--
-- Relationship: one category has many products (1 → N).
--   category.id  (primary key)  ←──  products.category_id  (foreign key, required)

-- ---------------------------------------------------------------------------
-- category
-- ---------------------------------------------------------------------------
create table if not exists public.category (
  id          bigint generated always as identity primary key,  -- DB chooses the id
  name        text        not null unique,                      -- no two categories share a name
  image       text        not null,                             -- HTTPS photo URL
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id            bigint generated always as identity primary key,
  name          text          not null,
  image         text          not null,                        -- HTTPS photo URL
  quantity      text          not null,                        -- pack size, e.g. 'Pack of 5'
  price         numeric(10,2) not null
                  constraint products_price_nonnegative check (price >= 0),  -- rupees
  category_id   bigint        not null
                  constraint products_category_id_fkey
                  references public.category (id)
                  on delete restrict,                          -- can't delete a category that still has products
  is_available  boolean       not null default true,           -- optional: hide a product without deleting it
  created_at    timestamptz   not null default now(),
  -- the same product name can't be listed twice in one category (keeps seeds from duplicating rows)
  constraint products_category_id_name_key unique (category_id, name)
);

-- Products are always listed by category, so index the foreign key.
create index if not exists products_category_id_idx on public.products (category_id);

-- ---------------------------------------------------------------------------
-- Row Level Security: on for both tables.
-- With RLS on and no policies, the public API returns no rows and accepts no writes.
-- Read-only SELECT policies are added in Assignment 8 (permissions.sql).
-- No write policies are ever created for client roles.
-- ---------------------------------------------------------------------------
alter table public.category enable row level security;
alter table public.products enable row level security;
