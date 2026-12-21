// A row of public.category exactly as the Data API returns it (id is a bigint → number).
export type CategoryRow = {
  id: number;
  name: string;
  image: string;
};

// A category inside the app. The id is a string because route params are strings:
// /category/3 arrives as id "3", so comparing and navigating with strings avoids 3 !== "3" bugs.
export type Category = {
  id: string;
  name: string;
  image: string;
};

// The columns the app asks for. Listing them explicitly avoids downloading created_at etc.
export const CATEGORY_COLUMNS = 'id, name, image';

export function toCategory(row: CategoryRow): Category {
  return {
    id: String(row.id),
    name: row.name,
    image: row.image,
  };
}
