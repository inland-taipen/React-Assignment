// TEMPORARY (A9 checkpoint): products are still local until A10. `categoryId` uses the
// seeded database category ids (as strings) so these match the live Home categories.
//
// A product the store sells. `categoryId` must match the `id` of a Category,
// which is how a product is linked to its category.
export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number; // in rupees; the ₹ sign is added in the UI
  quantity: string; // pack size, e.g. "Pack of 5"
  image: string;
};

// Photos are stored in this repo (week1/assets/products) and loaded from GitHub.
// Originals are from Wikimedia Commons (credits in README).
const PHOTO_BASE =
  'https://raw.githubusercontent.com/inland-taipen/React-Assignment/main/week1/assets/products';

// Lab Essentials has no products yet, so it shows the empty message.
export const products: Product[] = [
  {
    id: 'p1',
    categoryId: '1',
    name: 'Spiral Notebook',
    price: 85,
    quantity: '160 pages',
    image: `${PHOTO_BASE}/spiral-notebook.jpg`,
  },
  {
    id: 'p2',
    categoryId: '1',
    name: 'Blue Gel Pens',
    price: 50,
    quantity: 'Pack of 5',
    image: `${PHOTO_BASE}/gel-pens.jpg`,
  },
  {
    id: 'p3',
    categoryId: '2',
    name: 'Masala Instant Noodles',
    price: 14,
    quantity: '70 g',
    image: `${PHOTO_BASE}/instant-noodles.jpg`,
  },
  {
    id: 'p4',
    categoryId: '2',
    name: 'Butter Cookies Tin',
    price: 120,
    quantity: '300 g',
    image: `${PHOTO_BASE}/butter-cookies.jpg`,
  },
  {
    id: 'p5',
    categoryId: '3',
    name: 'Geometry Box',
    price: 150,
    quantity: '1 set',
    image: `${PHOTO_BASE}/geometry-box.jpg`,
  },
  {
    id: 'p6',
    categoryId: '3',
    name: 'USB Flash Drive 32 GB',
    price: 399,
    quantity: '1 piece',
    image: `${PHOTO_BASE}/usb-drive.jpg`,
  },
  {
    id: 'p7',
    categoryId: '4',
    name: 'Insulated Steel Bottle',
    price: 449,
    quantity: '750 ml',
    image: `${PHOTO_BASE}/steel-bottle.jpg`,
  },
  {
    id: 'p8',
    categoryId: '4',
    name: 'Hot and Cold Lunch Flask',
    price: 599,
    quantity: '1 litre',
    image: `${PHOTO_BASE}/vacuum-flask.jpg`,
  },
  {
    id: 'p9',
    categoryId: '5',
    name: 'Extension Board',
    price: 349,
    quantity: '4 sockets',
    image: `${PHOTO_BASE}/extension-board.jpg`,
  },
  {
    id: 'p10',
    categoryId: '5',
    name: 'Twin Bell Alarm Clock',
    price: 299,
    quantity: '1 piece',
    image: `${PHOTO_BASE}/alarm-clock.jpg`,
  },
];
