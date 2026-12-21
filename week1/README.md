# CampusStore

A mobile app for browsing campus essentials: stationery, snacks, study gear, bottles and
hostel room essentials. Built with Expo, Expo Router and TypeScript.

Browsing only: there is no cart or checkout.

## Run it

From the repository root (the Expo setup is shared by every week):

```bash
npm install
npm run week1
```

Scan the QR code with Expo Go on your phone, or press `a` for an Android emulator or `i` for
the iOS simulator.

## Milestones

| Tag | What's in it |
|---|---|
| `week1-assignment-1` | Static Home: header with app name, tagline and campus pickup location, a search box, and a scrollable "Shop by Category" section |
| `week1-assignment-2` | Search box tied to state with a Clear button and a "Searching for: ..." preview; 6 categories from typed local data shown as a 2-column grid of reusable `CategoryCard`s; tapping a card shows an Alert |
| `week1-assignment-3` | Navigation: tapping a category pushes `/category/[id]`; one dynamic screen shows the selected category (title, photo, "Products coming next"); an unknown ID such as `/category/999` shows "Category not found"; Back returns to Home |
| `week1-assignment-4` | Products: typed `Product` data linked to categories by `categoryId`; reusable `ProductCard` (photo, name, pack size, ₹ price, ADD); each category lists only its own products with `filter` + ScrollView + `map`; ADD shows a "cart coming soon" Alert |
| `week1-assignment-5` | Final: the product list is a 2-column `FlatList` with a header (photo, name, product count); a real category with no products shows an empty message, which is different from the "Category not found" view; README with models, flow and test scenarios |

## Project structure

```text
week1/src/
  app/
    _layout.tsx         # root Stack (tabs + category screen)
    (tabs)/
      _layout.tsx       # bottom tabs: Home, Explore
      index.tsx         # Home screen
      explore.tsx       # Explore screen
    category/
      [id].tsx          # one screen for every category
  components/
    CategoryCard.tsx    # one tappable category card
    ProductCard.tsx     # one product tile with an ADD button
  data/
    categories.ts       # Category type + category list
    products.ts         # Product type + product list
docs/
  PLAN.md               # milestone plan
  screenshots/
```

## Assignment 1 checklist

- Uses `SafeAreaView`, `View`, `Text`, `TextInput` and `ScrollView`
- The header row and location row use `flexDirection: 'row'`
- All text is inside `<Text>`; all styles are in `StyleSheet.create`
- The search box is uncontrolled for now (it gets connected to state in A2)

## Assignment 2 checklist

- `searchQuery` is stored with `useState`; the TextInput uses `value` and `onChangeText`
- The Clear button only appears when the search box is not empty
- "Searching for: ..." only appears when `searchQuery.trim()` is not empty (nothing is filtered yet)
- `src/data/categories.ts` exports the `Category` type and 6 categories
- `src/components/CategoryCard.tsx` takes `category: Category` and `onPress: (category: Category) => void`
- Home renders the grid with `categories.map` and `key={category.id}`, wrapping into 2 columns with `flexWrap`
- Tapping a card shows an Alert with that category's name

## Assignment 3 checklist

- `src/app/_layout.tsx` is a Stack; `src/app/(tabs)/_layout.tsx` keeps the native Home and Explore tabs
- One dynamic screen, `src/app/category/[id].tsx`, handles every category
- Home calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })` (this replaced the A2 Alert)
- The category screen reads `id` with `useLocalSearchParams<{ id: string }>()` and looks it up with `categories.find(item => item.id === id)`
- The header title is `category?.name ?? 'Category'`
- An unknown ID shows "Category not found" with a Back to Home button; the header Back button returns to Home

## Assignment 4 checklist

- `src/data/products.ts` exports the `Product` type and 10 products, 2 in each of 5 categories; every `categoryId` matches a real category `id`
- Lab Essentials deliberately has no products yet
- `src/components/ProductCard.tsx` takes `product: Product` and `onAdd: (product: Product) => void`
- Each card shows the photo, the name (at most 2 lines), the pack size, the price with ₹ added in the UI, and an ADD button
- The category screen uses `products.filter(product => product.categoryId === id)` and renders the result with ScrollView + `map` and `key={product.id}`
- ADD shows an Alert with that product's name saying the cart is coming soon; there is no cart state
- Unknown category IDs still show "Category not found"

## Assignment 5 checklist

- The category screen renders `categoryProducts` with a `FlatList`: `data`, `renderItem={({ item }) => ...}`, `keyExtractor={(item) => item.id}` and `numColumns={2}`
- `columnWrapperStyle` spaces the two cards in each row evenly
- `ListHeaderComponent` shows the category photo, name and product count
- `ListEmptyComponent` shows "No products yet" for a real category with zero products (Lab Essentials)
- An unknown ID shows a different, centred "Category not found" view with a Back to Home button
- ADD still only shows an Alert; there is no cart
- The category screen uses `SafeAreaView` with `edges={['bottom', 'left', 'right']}`, because the Stack header already covers the top

## TypeScript models

```ts
// src/data/categories.ts
export type Category = {
  id: string;
  name: string;
  image: string; // photo URL
};

// src/data/products.ts
export type Product = {
  id: string;
  categoryId: string; // matches Category.id
  name: string;
  price: number;      // rupees; "₹" is added in the UI
  quantity: string;   // pack size, e.g. "Pack of 5"
  image: string;      // photo URL
};
```

Component props:

```ts
type CategoryCardProps = { category: Category; onPress: (category: Category) => void };
type ProductCardProps = { product: Product; onAdd: (product: Product) => void };
```

`categories.find` returns one category (or `undefined`) for the route `id`;
`products.filter` returns every product whose `categoryId` matches it (possibly none).

## Navigation flow

```text
Root Stack
├── (tabs)                      bottom tabs
│   ├── Home      /             search preview + category grid
│   └── Explore   /explore
└── category/[id]               pushed on top of the tabs (no tab bar, has a Back arrow)
        found, has products  -> header + 2-column product list (ADD -> Alert)
        found, no products   -> header + "No products yet"
        not found            -> "Category not found" + Back to Home

Home --tap card--> router.push('/category/[id]', { id })   --Back--> Home
```

## Test scenarios

| # | Steps | Expected |
|---|---|---|
| 1 | Open the app | Home shows the header, pickup row, search box and 6 category cards |
| 2 | Type "pens" in search | Clear button and "Searching for: pens" appear; nothing is filtered |
| 3 | Type only spaces | Clear appears, the preview does not |
| 4 | Tap Clear | Search box empties; Clear and preview disappear |
| 5 | Tap each category card | Its own screen opens with the right title and photo |
| 6 | Open Stationery | Only Spiral Notebook and Blue Gel Pens, 2 per row, "2 products" in the header |
| 7 | Tap ADD on any product | Alert names that product and says the cart is coming soon |
| 8 | Open Lab Essentials | Header shows "0 products" and "No products yet" |
| 9 | Open `/category/999` | Title "Category", centred "Category not found", Back to Home works |
| 10 | Press Back from a category | Returns to Home with the search text unchanged |
| 11 | Switch to Explore and back | Both tabs still work |

## Screenshots

### Assignment 1

On Android (Expo Go). The gear button in the top right is Expo Go's developer
menu, not part of the app.

| Home | Typing in search | Scrolled |
|---|---|---|
| <img src="docs/screenshots/a1-home.jpeg" width="220" alt="Home screen with header, search box and Shop by Category section" /> | <img src="docs/screenshots/a1-search.jpeg" width="220" alt="Search box with text typed and keyboard open" /> | <img src="docs/screenshots/a1-scrolled.jpeg" width="220" alt="Home screen scrolled to the store hours and exam tip" /> |

### Assignment 2

| Category grid | Search preview and Clear | Category Alert |
|---|---|---|
| <img src="docs/screenshots/a2-grid.jpeg" width="220" alt="Home screen with a 2-column grid of category cards with photos" /> | <img src="docs/screenshots/a2-search.jpeg" width="220" alt="Search box with St typed, a Clear button and a Searching for St preview" /> | <img src="docs/screenshots/a2-alert.jpeg" width="220" alt="Alert saying You picked Stationery, products are coming soon" /> |

### Assignment 3

| Category screen (phone) | Unknown ID `/category/999` (web preview) |
|---|---|
| <img src="docs/screenshots/a3-category.jpeg" width="220" alt="Study Gear category screen with header title, photo, category ID and Products coming next box" /> | <img src="docs/screenshots/a3-not-found.png" width="420" alt="Category not found screen with the fallback title Category and a Back to Home button" /> |

### Assignment 4

| Category products | ADD Alert |
|---|---|
| <img src="docs/screenshots/a4-products.jpeg" width="220" alt="Stationery screen with 2 product cards, each with photo, name, pack size, rupee price and ADD" /> | <img src="docs/screenshots/a4-add-alert.jpeg" width="220" alt="Alert titled Spiral Notebook saying the cart is coming soon" /> |

### Assignment 5

| FlatList, 2 per row | Empty category (valid ID) | Unknown ID `/category/999` (web preview) |
|---|---|---|
| <img src="docs/screenshots/a5-products.jpeg" width="200" alt="Stationery screen with the FlatList header showing photo, name and 2 products, and 2 cards in one row" /> | <img src="docs/screenshots/a5-empty.jpeg" width="200" alt="Lab Essentials screen showing 0 products and No products yet" /> | <img src="docs/screenshots/a5-not-found.png" width="320" alt="Centred Category not found view with a question mark badge and Back to Home button" /> |

## Photo credits

Category photos are from Wikimedia Commons. Copies are kept in `assets/categories/` and the app
loads them from this GitHub repo, because Wikimedia blocks image requests from Android apps.

| Category | Photo | Author | Licence |
|---|---|---|---|
| Stationery | [Colored pencils in holder](https://commons.wikimedia.org/wiki/File:Colored_pencils_in_holder.jpg) | ThoBel-0043 | CC BY-SA 4.0 |
| Snacks | [Potato Chips](https://commons.wikimedia.org/wiki/File:Potato_Chips.jpg) | Gaurav Dhwaj Khadka | CC BY-SA 4.0 |
| Study Gear | [Sharp Scientific Calculator](https://commons.wikimedia.org/wiki/File:Sharp_Scientific_Calculator.jpg) | Matti Blume | CC BY-SA 2.0 |
| Bottles | [Multiple reusable water bottles](https://commons.wikimedia.org/wiki/File:Multiple_reusable_water_bottles.jpg) | Worlds Direction | CC0 |
| Room Essentials | [Lamp with a lampshade illuminated by sunlight](https://commons.wikimedia.org/wiki/File:Lamp_with_a_lampshade_illuminated_by_sunlight.jpg) | LoMit | CC BY-SA 4.0 |
| Lab Essentials | [Laboratory protection goggles](https://commons.wikimedia.org/wiki/File:Laboratory_protection_goggles-blue.jpg) | Lilly_M | CC BY-SA 3.0 |

Product photos, also from Wikimedia Commons, kept in `assets/products/`:

| Product | Photo | Author | Licence |
|---|---|---|---|
| Spiral Notebook | [Spiral binded notebook](https://commons.wikimedia.org/wiki/File:Spiral_binded_notebook_prepared_for_training_at_vijayapura_agriculture_training_institute.jpg) | Mallikarjunasj | CC BY-SA 3.0 |
| Blue Gel Pens | [Gel pen](https://commons.wikimedia.org/wiki/File:Gel_pen.jpg) | Akshaya govindasamy | CC BY-SA 4.0 |
| Masala Instant Noodles | [Alu Mimi Darjeeling](https://commons.wikimedia.org/wiki/File:Alu_Mimi_Darjeeling.jpg) | Sumit Surai | CC BY-SA 4.0 |
| Butter Cookies Tin | [Koekjestrommel open](https://commons.wikimedia.org/wiki/File:Koekjestrommel_open.jpg) | Pudding4brains | Public domain |
| Geometry Box | [Estoig geomètric](https://commons.wikimedia.org/wiki/File:Estoig_geom%C3%A8tric.jpg) | Paucabot | CC BY-SA 4.0 |
| USB Flash Drive 32 GB | [Supertalent USB-Stick](https://commons.wikimedia.org/wiki/File:Supertalent_USB-Stick.jpg) | Afrank99 | CC BY-SA 3.0 |
| Insulated Steel Bottle | [Stainless Steel Water Bottle](https://commons.wikimedia.org/wiki/File:Stainless_Steel_Water_Bottle.jpg) | Gannu03 | CC BY-SA 4.0 |
| Hot and Cold Lunch Flask | [Japanese vacuum flask](https://commons.wikimedia.org/wiki/File:Japanese_vacuum_flask.jpg) | Petey21 | CC0 |
| Extension Board | [Power strips with extension cord](https://commons.wikimedia.org/wiki/File:Power_strips_with_extension_cord.jpg) | Dmitry Makeev | CC BY-SA 4.0 |
| Twin Bell Alarm Clock | [Classic alarm clock](https://commons.wikimedia.org/wiki/File:Classic_alarm_clock_20180513.jpg) | Santeri Viinamäki | CC BY-SA 4.0 |
