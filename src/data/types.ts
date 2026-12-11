export type Locale = 'en' | 'es';
export type LocalizedText = Record<Locale, string>;

export interface Category {
  id: string; // label lives in i18n: categories.<id>
}

export interface Product {
  id: string; // slug, e.g. "wireless-headphones"
  name: LocalizedText;
  description: LocalizedText;
  categoryId: string;
  price: number; // USD, major units (e.g. 59.9)
  rating: number; // 0–5, one decimal
  ratingCount: number;
  inStock: boolean;
  featured: boolean;
  image: string; // filename inside public/images/products/
  imageAlt: LocalizedText;
}
