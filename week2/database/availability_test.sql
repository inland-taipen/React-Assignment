-- CampusStore — Assignment 8: is_available test (run step by step in the SQL Editor)
-- Shows that the products policy hides an unavailable product from public reads.
-- The SQL Editor runs as an admin role that bypasses RLS, so to see the public view
-- either use the Postman "GET products in category" request or step 2's role switch.

-- Step 1. Temporarily hide one product.
update public.products
set is_available = false
where name = 'Blue Gel Pens'
  and category_id = (select id from public.category where name = 'Stationery')
returning id, name, is_available;

-- Step 2. Read as the public (anon) role, inside a transaction that is rolled back.
-- Expect Stationery to list 2 products here; Blue Gel Pens is missing.
begin;
set local role anon;
select p.id, p.name
from public.products p
where p.category_id = (select id from public.category where name = 'Stationery')
order by p.id;
rollback;

-- Step 3. Restore it (expect is_available = true), then repeat step 2: 3 products again.
update public.products
set is_available = true
where name = 'Blue Gel Pens'
  and category_id = (select id from public.category where name = 'Stationery')
returning id, name, is_available;
