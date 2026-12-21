// A row of public.products as the app selects it from the Data API.
// ids are bigints (numbers); price is numeric, which the API may send as a number or a string.
export type ProductRow = {
  id: number;
  name: string;
  image: string;
  category_id: number;
  quantity: string;
  price: number | string;
};

// A product inside the app: string ids (like route params) and a numeric price in rupees.
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // matches Category.id
  quantity: string; // pack size, e.g. "Pack of 5"
  price: number; // rupees; the ₹ sign is added in the UI
};

export const PRODUCT_COLUMNS = 'id, name, image, category_id, quantity, price';

export function toProduct(row: ProductRow): Product {
  return {
    id: String(row.id),
    name: row.name,
    image: row.image,
    category_id: String(row.category_id),
    quantity: row.quantity,
    price: Number(row.price),
  };
}
