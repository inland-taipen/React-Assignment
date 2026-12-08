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

## Project structure

```text
src/
  app/
    _layout.tsx         # root Stack
    (tabs)/
      _layout.tsx       # bottom tabs: Home, Explore
      index.tsx         # Home screen
      explore.tsx       # Explore screen
  components/           # reusable cards (from A2)
  data/                 # local typed data (from A2)
docs/
  PLAN.md               # milestone plan
  screenshots/
```

## Assignment 1 checklist

- Uses `SafeAreaView`, `View`, `Text`, `TextInput` and `ScrollView`
- The header row and location row use `flexDirection: 'row'`
- All text is inside `<Text>`; all styles are in `StyleSheet.create`
- The search box is uncontrolled for now (it gets connected to state in A2)

## Screenshots

Assignment 1 on Android (Expo Go). The gear button in the top right is Expo Go's developer
menu, not part of the app.

| Home | Typing in search | Scrolled |
|---|---|---|
| <img src="docs/screenshots/a1-home.jpeg" width="220" alt="Home screen with header, search box and Shop by Category section" /> | <img src="docs/screenshots/a1-search.jpeg" width="220" alt="Search box with text typed and keyboard open" /> | <img src="docs/screenshots/a1-scrolled.jpeg" width="220" alt="Home screen scrolled to the store hours and exam tip" /> |
