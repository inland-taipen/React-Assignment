# React Assignments

One Expo + TypeScript project shared by every week. The common setup lives in the root
(`package.json`, `node_modules`, `tsconfig.json`, `app.json`/`app.config.js`, app icons in
`assets/`). Each week's assignment code lives in its own folder.

| Week | Project | Folder | Run |
|---|---|---|---|
| Week 1 | CampusStore: campus essentials browsing app, assignments A1–A5 | [`week1/`](week1/) | `npm run week1` |
| Week 2 | CampusStore live catalogue: Supabase/PostgreSQL backend, secured Data API, live data in Expo, assignments A6–A10 | [`week2/`](week2/) | `npm run week2` |

```bash
npm install
npm run week1   # or: npm run week2
```

`app.config.js` points Expo Router at `<week>/src/app`. The scripts pass `--clear`, so
switching weeks doesn't reuse the other week's Metro cache.
