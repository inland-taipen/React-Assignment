-- CampusStore — Assignment 9: controlled empty catalogue for the Home "No categories yet" state
-- Development project only. No rows are deleted or changed: the public read policy is
-- narrowed to match nothing, so the API returns [] (a successful, empty response).

-- Step 1. Make the public category read return 0 rows.
alter policy "Public can read categories" on public.category using (false);

-- Step 2. In the app, reload Home (shake → Reload, or press r in the Expo terminal).
--         Expect "No categories yet". Postman request 1 returns 200 [].

-- Step 3. Restore the policy, then reload Home again: the 6 categories come back.
alter policy "Public can read categories" on public.category using (true);

-- Check the policy is restored (expect qual = true).
select policyname, qual from pg_policies
where schemaname = 'public' and tablename = 'category';
