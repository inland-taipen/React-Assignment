// A category the store sells. `image` is a remote photo URL.
export type Category = {
  id: string;
  name: string;
  image: string;
};

// Photos are stored in this repo (week1/assets/categories) and loaded from GitHub.
// Originals are from Wikimedia Commons (credits in README).
const PHOTO_BASE =
  'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/categories';

export const categories: Category[] = [
  {
    id: 'stationery',
    name: 'Stationery',
    image: `${PHOTO_BASE}/stationery.jpg`,
  },
  {
    id: 'snacks',
    name: 'Snacks',
    image: `${PHOTO_BASE}/snacks.jpg`,
  },
  {
    id: 'study-gear',
    name: 'Study Gear',
    image: `${PHOTO_BASE}/study-gear.jpg`,
  },
  {
    id: 'bottles',
    name: 'Bottles',
    image: `${PHOTO_BASE}/bottles.jpg`,
  },
  {
    id: 'room-essentials',
    name: 'Room Essentials',
    image: `${PHOTO_BASE}/room-essentials.jpg`,
  },
  {
    id: 'lab-essentials',
    name: 'Lab Essentials',
    image: `${PHOTO_BASE}/lab-essentials.jpg`,
  },
];
