import { Category } from '../types/category';

// TEMPORARY (A9 checkpoint): Home now loads categories from Supabase. This local list is only
// used by the category screen until A10. Its ids match the ids seed.sql generated in my
// project (1–6); check yours with `select id, name from public.category order by id;`.
// Removed in A10.
// Photos are stored in this repo (week1/assets/categories) and loaded from GitHub.
// Originals are from Wikimedia Commons (credits in README).
const PHOTO_BASE =
  'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/categories';

export const categories: Category[] = [
  {
    id: '1',
    name: 'Stationery',
    image: `${PHOTO_BASE}/stationery.jpg`,
  },
  {
    id: '2',
    name: 'Snacks',
    image: `${PHOTO_BASE}/snacks.jpg`,
  },
  {
    id: '3',
    name: 'Study Gear',
    image: `${PHOTO_BASE}/study-gear.jpg`,
  },
  {
    id: '4',
    name: 'Bottles',
    image: `${PHOTO_BASE}/bottles.jpg`,
  },
  {
    id: '5',
    name: 'Room Essentials',
    image: `${PHOTO_BASE}/room-essentials.jpg`,
  },
  {
    id: '6',
    name: 'Lab Essentials',
    image: `${PHOTO_BASE}/lab-essentials.jpg`,
  },
];
