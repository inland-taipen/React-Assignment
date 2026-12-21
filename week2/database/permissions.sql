-- CampusStore — Assignment 8: read-only public Data API
-- Run after schema.sql and seed.sql. Safe to re-run.
--
-- Three separate layers decide what a client can do:
--   1. Exposure   the `public` schema is served by the Data API (Project Settings → Data API).
--   2. Privileges GRANT decides which OPERATIONS a role may attempt on a table (SELECT, INSERT...).
--   3. Policies   RLS decides which ROWS an allowed operation can see or change.
-- A request needs all three. The publishable key only says "I am anon"; it grants nothing itself.

-- ---------------------------------------------------------------------------
-- 0. Inspect first: what already exists? (run these before changing anything)
-- ---------------------------------------------------------------------------
select grantee, table_name, string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('category', 'products')
  and grantee in ('anon', 'authenticated')
group by grantee, table_name
order by table_name, grantee;

select tablename, policyname, cmd, roles, qual
from pg_policies
where schemaname = 'public' and tablename in ('category', 'products')
order by tablename, policyname;

-- ---------------------------------------------------------------------------
-- 1. Privileges: client roles may only SELECT the two catalogue tables.
-- Supabase grants ALL to anon/authenticated on new public tables by default,
-- so first remove everything, then grant back only SELECT.
-- ---------------------------------------------------------------------------
revoke all on table public.category, public.products from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on table public.category, public.products to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. RLS stays on (schema.sql already enabled it; repeating it is harmless).
-- ---------------------------------------------------------------------------
alter table public.category enable row level security;
alter table public.products enable row level security;

-- ---------------------------------------------------------------------------
-- 3. Row policies: read-only. "drop policy if exists" + "create" replaces the policy
-- instead of adding a duplicate when this file is run again.
-- There are deliberately NO insert/update/delete policies.
-- ---------------------------------------------------------------------------
drop policy if exists "Public can read categories" on public.category;
create policy "Public can read categories"
  on public.category
  for select
  to anon, authenticated
  using (true);                    -- every category is public catalogue data

drop policy if exists "Public can read available products" on public.products;
create policy "Public can read available products"
  on public.products
  for select
  to anon, authenticated
  using (is_available = true);     -- hidden products never leave the database

-- ---------------------------------------------------------------------------
-- 4. Verify (expected results are in README → Assignment 8)
-- ---------------------------------------------------------------------------

-- 4a. Privileges: expect exactly SELECT for anon and authenticated on both tables.
select grantee, table_name, string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('category', 'products')
  and grantee in ('anon', 'authenticated')
group by grantee, table_name
order by table_name, grantee;

-- 4b. The same check asked the other way: can each role write? (expect all false)
select r.role, t.tbl,
       has_table_privilege(r.role, t.tbl, 'SELECT') as can_select,
       has_table_privilege(r.role, t.tbl, 'INSERT') as can_insert,
       has_table_privilege(r.role, t.tbl, 'UPDATE') as can_update,
       has_table_privilege(r.role, t.tbl, 'DELETE') as can_delete
from (values ('anon'), ('authenticated')) as r(role)
cross join (values ('public.category'), ('public.products')) as t(tbl)
order by t.tbl, r.role;

-- 4c. RLS is enabled on both tables (expect true, true).
select relname as table_name, relrowsecurity as rls_enabled
from pg_class
where oid in ('public.category'::regclass, 'public.products'::regclass)
order by relname;

-- 4d. Policies: expect exactly one SELECT policy per table.
select tablename, policyname, cmd, roles, qual
from pg_policies
where schemaname = 'public' and tablename in ('category', 'products')
order by tablename, policyname;
