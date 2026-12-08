# CampusStore

A mobile app for browsing campus essentials: stationery, snacks, study gear, bottles and
hostel room essentials. Built with Expo, Expo Router and TypeScript.

Browsing only: there is no cart or checkout.

## Run it

```bash
cd week1
npm install
npx expo start
```

Scan the QR code with Expo Go on your phone, or press `a` for an Android emulator or `i` for
the iOS simulator.

## Milestones

| Tag | What's in it |
|---|---|
| `week1-assignment-1` | Static Home: header with app name, tagline and campus pickup location, a search box, and a scrollable "Shop by Category" section |
| `week1-assignment-2` | Search box tied to state with a Clear button and a "Searching for: ..." preview; 6 categories from typed local data shown as a 2-column grid of reusable `CategoryCard`s; tapping a card shows an Alert |
| `week1-assignment-3` | Navigation: tapping a category pushes `/category/[id]`; one dynamic screen shows the selected category (title, photo, "Products coming next"); an unknown ID such as `/category/999` shows "Category not found"; Back returns to Home |

## Project structure

```text
src/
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
  data/
    categories.ts       # Category type + category list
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

## Navigation flow

```text
Tabs (Home, Explore)
  Home --tap category card--> /category/[id]  (pushed on the root Stack, no tab bar)
                                 found     -> category name, photo, "Products coming next"
                                 not found -> "Category not found" + Back to Home
  <--Back------------------------
```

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
