-- CampusStore — Assignment 7: seed the campus catalogue
-- Run after schema.sql. Safe to re-run: existing rows are skipped (on conflict do nothing),
-- so a second run never duplicates categories or products.
--
-- Photos: the A1–A5 photos are stored in this repo (week1/assets) and served from GitHub.
-- Products marked TEMPORARY use a placeholder PNG from placehold.co until a real photo is added.

-- ---------------------------------------------------------------------------
-- 1. Categories (the six A5 categories, same names and photos)
-- ---------------------------------------------------------------------------
insert into public.category (name, image) values
  ('Stationery',      'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/categories/stationery.jpg'),
  ('Snacks',          'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/categories/snacks.jpg'),
  ('Study Gear',      'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/categories/study-gear.jpg'),
  ('Bottles',         'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/categories/bottles.jpg'),
  ('Room Essentials', 'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/categories/room-essentials.jpg'),
  ('Lab Essentials',  'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/categories/lab-essentials.jpg')
on conflict (name) do nothing;

-- ---------------------------------------------------------------------------
-- 2. Products (batch insert)
-- category_id is looked up from the category NAME, never assumed to be 1, 2, 3...
--
-- Counts: Stationery 3 (odd, for testing the grid), Snacks 4, Study Gear 3,
--         Bottles 3, Room Essentials 3, Lab Essentials 0 (deliberately empty) = 16 products.
--
-- 'Sticky Notes' (Stationery) is the row added by hand in the Table Editor.
-- It is listed here too so the seed is reproducible; if it already exists,
-- unique (category_id, name) + on conflict skips it instead of duplicating it.
-- ---------------------------------------------------------------------------
insert into public.products (name, image, quantity, price, category_id)
select v.name, v.image, v.quantity, v.price, c.id
from (values
  -- Stationery (3)
  ('Stationery',      'Spiral Notebook',            'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/products/spiral-notebook.jpg', '160 pages',      85.00),
  ('Stationery',      'Blue Gel Pens',              'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/products/gel-pens.jpg',        'Pack of 5',      50.00),
  ('Stationery',      'Sticky Notes',               'https://placehold.co/600x400/png?text=Sticky+Notes',                                                             '4 pads x 100 sheets', 120.00),  -- TEMPORARY photo
  -- Snacks (4)
  ('Snacks',          'Masala Instant Noodles',     'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/products/instant-noodles.jpg', '70 g',           14.00),
  ('Snacks',          'Butter Cookies Tin',         'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/products/butter-cookies.jpg',  '300 g',         120.00),
  ('Snacks',          'Roasted Salted Peanuts',     'https://placehold.co/600x400/png?text=Roasted+Peanuts',                                                          '150 g pouch',    40.00),  -- TEMPORARY photo
  ('Snacks',          'Oats and Honey Energy Bar',  'https://placehold.co/600x400/png?text=Energy+Bar',                                                               'Pack of 2',      60.00),  -- TEMPORARY photo
  -- Study Gear (3)
  ('Study Gear',      'Geometry Box',               'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/products/geometry-box.jpg',    '1 set',         150.00),
  ('Study Gear',      'USB Flash Drive 32 GB',      'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/products/usb-drive.jpg',       '1 piece',       399.00),
  ('Study Gear',      'Scientific Calculator',      'https://placehold.co/600x400/png?text=Scientific+Calculator',                                                    '1 piece',       695.00),  -- TEMPORARY photo
  -- Bottles (3)
  ('Bottles',         'Insulated Steel Bottle',     'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/products/steel-bottle.jpg',    '750 ml',        449.00),
  ('Bottles',         'Hot and Cold Lunch Flask',   'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/products/vacuum-flask.jpg',    '1 litre',       599.00),
  ('Bottles',         'Collapsible Silicone Bottle','https://placehold.co/600x400/png?text=Silicone+Bottle',                                                          '500 ml',        249.00),  -- TEMPORARY photo
  -- Room Essentials (3)
  ('Room Essentials', 'Extension Board',            'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/products/extension-board.jpg', '4 sockets',     349.00),
  ('Room Essentials', 'Twin Bell Alarm Clock',      'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/products/alarm-clock.jpg',     '1 piece',       299.00),
  ('Room Essentials', 'LED Desk Lamp',              'https://placehold.co/600x400/png?text=LED+Desk+Lamp',                                                            '1 piece, USB powered', 499.00)   -- TEMPORARY photo
) as v(category_name, name, image, quantity, price)
join public.category c on c.name = v.category_name
on conflict (category_id, name) do nothing;

-- ---------------------------------------------------------------------------
-- 3. Check: counts per category (expect 3, 4, 3, 3, 3, 0 = 16)
-- ---------------------------------------------------------------------------
select c.id, c.name, count(p.id) as product_count
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.id;
