-- CampusStore — Assignment 7: SQL query exercises
-- Run each query on its own in the SQL Editor (select it, then Run).
-- Results recorded from the seeded catalogue are in README.md → "Query results".

-- Q1a. All categories
select id, name, image, created_at
from public.category
order by id;

-- Q1b. All products
select id, name, quantity, price, category_id, is_available
from public.products
order by id;

-- Q2. Products in one selected category.
-- The id is looked up from the name, so this works whatever id Snacks received.
select p.id, p.name, p.quantity, p.price
from public.products p
where p.category_id = (select id from public.category where name = 'Snacks')
order by p.name;

-- Q3. Case-insensitive partial name search ("BOTTLE" matches "Insulated Steel Bottle")
select id, name, price
from public.products
where name ilike '%bottle%'
order by name;

-- Q4a. Products under ₹100
select id, name, price
from public.products
where price < 100
order by price asc;

-- Q4b. All products sorted by ascending price (name breaks ties)
select id, name, price
from public.products
order by price asc, name asc;

-- Q5. Products joined to their category names
select p.id, p.name as product, c.name as category, p.price
from public.products p
join public.category c on c.id = p.category_id
order by c.name, p.name;

-- Q6. Product count per category, including categories with no products.
-- LEFT JOIN keeps every category; count(p.id) counts 0 when there is no match.
select c.name as category, count(p.id) as product_count
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.id;

-- Q7. Targeted update: change ONE product's image, matched by its unique (category, name).
-- Step 1: look at the row first and note its id.
select p.id, p.name, p.image
from public.products p
join public.category c on c.id = p.category_id
where c.name = 'Room Essentials' and p.name = 'LED Desk Lamp';

-- Step 2: update only that row. "returning" shows exactly what changed (expect 1 row).
update public.products
set image = 'https://placehold.co/600x400/png?text=LED+Desk+Lamp+(updated)'
where name = 'LED Desk Lamp'
  and category_id = (select id from public.category where name = 'Room Essentials')
returning id, name, image;

-- Step 3: verify. Only the lamp has the new image; every other product is unchanged.
select id, name, image
from public.products
where image like '%(updated)%';
