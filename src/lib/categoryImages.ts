/**
 * One conceptual photo per shop category. Used by the homepage category
 * section and the header mega menu so a category always looks the same.
 */
export const CATEGORY_IMAGES: Record<string, string> = {
  women: '/images/home/category/topics/women.jpg',
  men: '/images/home/category/topics/men.jpg',
  children: '/images/home/category/topics/children.jpg',
  clothing: '/images/home/category/topics/clothing.jpg',
  shoes: '/images/home/category/topics/shoes.jpg',
  bags: '/images/home/category/topics/bags.jpg',
  accessories: '/images/home/category/topics/accessories.jpg',
  jewellery: '/images/home/category/topics/jewellery.jpg',
  homeware: '/images/home/category/topics/homeware.jpg',
  books: '/images/home/category/topics/books.jpg',
  electronics: '/images/home/category/topics/electronics.jpg',
};

const FALLBACK = '/images/home/category/topics/clothing.jpg';

/** Accepts a category id or name ("Homeware", "homeware", "jewelry"). */
export function categoryImage(idOrName?: string | null): string {
  const key = String(idOrName || '')
    .trim()
    .toLowerCase()
    .replace(/^jewelry$/, 'jewellery')
    .replace(/[^a-z]+/g, '-');
  return CATEGORY_IMAGES[key] || FALLBACK;
}
