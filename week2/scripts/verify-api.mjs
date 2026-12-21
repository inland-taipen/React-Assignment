// CampusStore — Assignment 8: command-line version of the Postman checks.
// Uses the same publishable key as the app, read from .env (never printed).
//
//   node --env-file=.env week2/scripts/verify-api.mjs     (from the repo root)
//
// Output is safe to paste into docs/test-evidence: the URL host and key are redacted.

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

if (!url || !key) {
  console.error('Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_KEY in .env');
  process.exit(1);
}

const headers = { apikey: key };
let failures = 0;

function check(label, ok, detail = '') {
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  (${detail})` : ''}`);
}

async function get(path) {
  const res = await fetch(`${url}/rest/v1/${path}`, { headers });
  const body = await res.json();
  console.log(`\nGET /rest/v1/${path}  ->  ${res.status}`);
  return { res, body };
}

// 1. All categories
const cats = await get('category?select=id,name,image&order=id.asc');
check('categories: 200', cats.res.status === 200);
check('categories: rows returned', cats.body.length > 0, `${cats.body.length} rows`);
console.log(cats.body.map((c) => `  ${c.id}  ${c.name}`).join('\n'));

// 2. All products
const prods = await get('products?select=id,name,price,category_id&order=id.asc');
check('products: 200', prods.res.status === 200);
check('products: rows returned', prods.body.length > 0, `${prods.body.length} rows`);

if (cats.body.length === 0 || prods.body.length === 0) {
  console.log('\nNo rows to test with: run seed.sql and permissions.sql first.');
  process.exit(1);
}

// 3. Products in one category
const categoryId = cats.body[0].id;
const inCat = await get(`products?select=id,name,price,category_id&category_id=eq.${categoryId}&order=id.asc`);
check(
  `category_id=eq.${categoryId}: only matching rows`,
  inCat.res.status === 200 && inCat.body.every((p) => p.category_id === categoryId),
  `${inCat.body.length} rows`,
);
console.log(inCat.body.map((p) => `  ${p.id}  ${p.name}  ₹${p.price}`).join('\n'));

// 4. Under ₹100, cheapest first
const cheap = await get('products?select=id,name,price&price=lt.100&order=price.asc');
const prices = cheap.body.map((p) => Number(p.price));
check('price=lt.100: all below 100', prices.every((p) => p < 100), prices.join(', '));
check('order=price.asc: sorted', prices.every((p, i) => i === 0 || prices[i - 1] <= p));

// 5. No-op PATCH with the guest key must be denied
const target = prods.body[0];
const patch = await fetch(`${url}/rest/v1/products?id=eq.${target.id}`, {
  method: 'PATCH',
  headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=representation' },
  body: JSON.stringify({ price: target.price }),
});
const patchBody = await patch.json();
console.log(`\nPATCH /rest/v1/products?id=eq.${target.id}  {"price": ${target.price}}  ->  ${patch.status}`);
console.log(`  ${JSON.stringify({ code: patchBody.code, message: patchBody.message })}`);
check('guest PATCH denied (401/403)', patch.status === 401 || patch.status === 403);

// 6. Product unchanged
const after = await get(`products?select=id,name,price&id=eq.${target.id}`);
check('price unchanged after denied PATCH', Number(after.body[0]?.price) === Number(target.price), `₹${after.body[0]?.price}`);

console.log(`\n${failures === 0 ? 'All checks passed.' : `${failures} check(s) failed.`}`);
process.exit(failures === 0 ? 0 : 1);
