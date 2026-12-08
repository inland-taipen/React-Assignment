# CampusStore — milestone plan

A mobile app for browsing campus essentials (stationery, snacks, study gear, bottles, room
essentials). Browsing only: no checkout, no cart.

## How the app grows

| Milestone | What's added | Files touched |
|---|---|---|
| A1 Static home | Header (name, tagline, campus row), uncontrolled search box, ScrollView with "Shop by Category" title and intro | `src/app/(tabs)/index.tsx`, README |
| A2 Interactive home | Controlled search with clear button and "Searching for: …" preview; typed categories; reusable `CategoryCard`; grid via `map` + `flexWrap`; tap shows Alert | + `src/data/categories.ts`, `src/components/CategoryCard.tsx` |
| A3 Navigation | Root Stack + tabs (Home, Explore); `category/[id]` screen; Home pushes the route; `find` lookup; title from `category?.name ?? 'Category'`; "Category not found" | + `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx`, `src/app/(tabs)/explore.tsx`, `src/app/category/[id].tsx` |
| A4 Products | Typed products linked by `categoryId`; reusable `ProductCard` with typed `onAdd`; category screen filters products, renders with ScrollView + map; ADD shows Alert | + `src/data/products.ts`, `src/components/ProductCard.tsx` |
| A5 FlatList + polish | 2-column FlatList (`keyExtractor`, `numColumns`, `columnWrapperStyle`), header with title and count, empty state for a valid category with no products, separate not-found view; final README | `src/app/category/[id].tsx`, README, `docs/screenshots/` |

## Final tree

```text
src/
  app/
    _layout.tsx           # root Stack (A3)
    (tabs)/
      _layout.tsx         # tabs: Home, Explore (A3)
      index.tsx           # Home (A1 → A3)
      explore.tsx         # Explore tab (A3)
    category/
      [id].tsx            # dynamic category screen (A3 → A5)
  components/
    CategoryCard.tsx      # A2
    ProductCard.tsx       # A4
  data/
    categories.ts         # A2
    products.ts           # A4
docs/
  PLAN.md
  screenshots/            # A5
README.md
```

## Data models

```ts
// src/data/categories.ts (A2)
export type Category = { id: string; name: string; image: string };

// src/data/products.ts (A4)
export type Product = {
  id: string;
  categoryId: string; // must match a Category.id
  name: string;
  price: number;      // number in data, "₹" added in UI
  quantity: string;   // pack size, e.g. "Pack of 5"
  image: string;
};
```

Catalog targets: at least 4 categories (6 in use: Stationery, Snacks, Study Gear, Bottles,
Room Essentials, Lab Essentials); at least 8 products, at least 2 per category. For the A5 empty-state check,
Lab Essentials is kept with no products on purpose, so no temporary test data is needed.

## Milestone checklists

### A1 — Static home (tag `week1-assignment-1`)
- [x] Scaffold Expo app (default template with Expo Router in `src/app`), strip template demo content
- [x] SafeAreaView root; header with app name, tagline, campus location in a `flexDirection: 'row'`
- [x] TextInput with helpful placeholder (uncontrolled)
- [x] ScrollView with "Shop by Category" title and intro text (no cards)
- [x] All styles in `StyleSheet.create`; no raw text in View; readable on a small phone
- [x] README: how to run, screenshot

### A2 — Interactive home (tag `week1-assignment-2`)
- [x] `searchQuery` state with `value` / `onChangeText`
- [x] Clear button shown only when input is not empty
- [x] "Searching for: …" shown when `searchQuery.trim()` is not empty (no filtering)
- [x] `categories.ts` with `Category` type and 4+ categories
- [x] `CategoryCard` props: `category: Category`, `onPress`; image, name, accessible Pressable
- [x] Grid of 2 or 3 columns from `categories.map` with `key={category.id}` and `flexWrap`
- [x] Tap shows Alert with that category's name

### A3 — Navigation (tag `week1-assignment-3`)
- [x] Root `_layout.tsx` is a Stack; `(tabs)/_layout.tsx` has Home and Explore tabs
- [x] `category/[id].tsx` (one file for all categories)
- [x] Home calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })` instead of the Alert
- [x] Typed `useLocalSearchParams<{ id: string }>()`, `categories.find(...)`
- [x] `Stack.Screen` title is `category?.name ?? 'Category'`; "products coming next" placeholder
- [x] `/category/999` shows "Category not found"; Back returns to Home

### A4 — Products (tag `week1-assignment-4`)
- [x] `products.ts` with `Product` type, 8+ products, every `categoryId` valid
- [x] `ProductCard` props: `product: Product`, `onAdd: (product: Product) => void`
- [x] Name (max 2 lines via `numberOfLines`), image, quantity, `₹` price, ADD Pressable
- [x] Category screen: `products.filter(p => p.categoryId === id)` rendered with ScrollView + map
- [x] ADD shows an Alert naming the product, saying cart is coming soon
- [x] Unknown category handling still works

### A5 — FlatList and polish (tag `week1-assignment-5`)
- [x] FlatList with `data`, `renderItem={({ item }) => ...}`, `keyExtractor={item => item.id}`, `numColumns={2}`
- [x] `columnWrapperStyle` for even two-column cards; title and count in `ListHeaderComponent`
- [x] `ListEmptyComponent` for a valid category with zero products
- [x] Unknown category shows a different not-found view
- [ ] Regression pass on phone: tabs, back, search preview, category grid, ADD alerts
- [ ] README: navigation flow, folder tree, TS models, test scenarios, screenshots (A4/A5 screenshots pending)

## Regression test scenarios (run before every tag)
1. App opens on Home without errors; header, search and categories are visible.
2. Typing shows the preview and clear button; clearing hides both.
3. Every category card opens its own screen with the right title.
4. `/category/999` shows not-found; Back works.
5. Each category lists only its own products; ADD alert names the right product.
6. (A5) The empty test category shows the empty message, which is different from not-found.
7. Explore tab still works.
