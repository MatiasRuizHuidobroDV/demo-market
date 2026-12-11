import type { Product } from '@/data/types';
import { ProductCard } from './ProductCard';
import styles from './ProductGrid.module.css';

export interface ProductGridProps {
  products: Product[];
}

/** Responsive grid of product cards: 1 → 2 (600px) → 3 (900px) → 4 (1200px) columns. */
export function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) return null;

  return (
    // Explicit role keeps list semantics in Safari, which drops them once list-style is removed.
    // eslint-disable-next-line jsx-a11y/no-redundant-roles
    <ul role="list" className={styles.grid}>
      {products.map((product) => (
        <li key={product.id} className={styles.item}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
