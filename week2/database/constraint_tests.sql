-- CampusStore — Assignment 6: controlled constraint tests
-- Safe to run any time: every insert that is supposed to fail is caught,
-- and the one insert that succeeds is rolled back. Nothing is left behind.
-- Read the NOTICE lines in the SQL Editor output ("OK: ..." means the rule held).

-- 1. A negative price is rejected by products_price_nonnegative.
--    (The temporary category made here is undone together with the failed insert.)
do $$
declare tmp_id bigint;
begin
  insert into public.category (name, image)
  values ('Constraint test category', 'https://example.com/x.png')
  returning id into tmp_id;
  insert into public.products (name, image, quantity, price, category_id)
  values ('Test negative price', 'https://example.com/x.png', '1 piece', -5, tmp_id);
  raise exception 'FAIL: negative price was accepted';
exception
  when check_violation then raise notice 'OK: negative price rejected -> %', sqlerrm;
end $$;

-- 2. A category_id that doesn't exist is rejected by the foreign key.
do $$
begin
  insert into public.products (name, image, quantity, price, category_id)
  values ('Test bad category', 'https://example.com/x.png', '1 piece', 10, 999999);
  raise exception 'FAIL: invalid category reference was accepted';
exception
  when foreign_key_violation then raise notice 'OK: invalid category rejected -> %', sqlerrm;
end $$;

-- 3. Required fields can't be null.
do $$
begin
  insert into public.category (name, image) values (null, 'https://example.com/x.png');
  raise exception 'FAIL: null category name was accepted';
exception
  when not_null_violation then raise notice 'OK: null category name rejected -> %', sqlerrm;
end $$;

do $$
begin
  insert into public.products (name, image, quantity, price, category_id)
  values ('Test missing category', 'https://example.com/x.png', '1 piece', 10, null);
  raise exception 'FAIL: product without category was accepted';
exception
  when not_null_violation then raise notice 'OK: product without category rejected -> %', sqlerrm;
end $$;

-- 4. Category names are unique.
do $$
begin
  insert into public.category (name, image) values ('Constraint test duplicate', 'https://example.com/x.png');
  insert into public.category (name, image) values ('Constraint test duplicate', 'https://example.com/y.png');
  raise exception 'FAIL: duplicate category name was accepted';
exception
  when unique_violation then raise notice 'OK: duplicate category name rejected -> %', sqlerrm;
end $$;

-- 5. Deleting a category that still has products is blocked (on delete restrict).
do $$
declare tmp_id bigint;
begin
  insert into public.category (name, image)
  values ('Constraint test parent', 'https://example.com/x.png')
  returning id into tmp_id;
  insert into public.products (name, image, quantity, price, category_id)
  values ('Constraint test child', 'https://example.com/x.png', '1 piece', 10, tmp_id);
  delete from public.category where id = tmp_id;
  raise exception 'FAIL: referenced category was deleted';
exception
  when foreign_key_violation then raise notice 'OK: referenced category delete blocked -> %', sqlerrm;
end $$;

-- 6. A new row gets a generated id (then the test row is rolled back).
begin;
insert into public.category (name, image)
values ('Identity test (rolled back)', 'https://example.com/x.png')
returning id as generated_id, name;
rollback;

-- 7. RLS is on for both tables (expect true, true).
select relname as table_name, relrowsecurity as rls_enabled
from pg_class
where oid in ('public.category'::regclass, 'public.products'::regclass)
order by relname;
