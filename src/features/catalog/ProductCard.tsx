import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import { Rating } from '@/components/ui/Rating';
import { assetUrl } from '@/config/site';
import type { Product } from '@/data/types';
import { AddToCartControl } from '@/features/cart/AddToCartControl';
import { useLocale } from '@/i18n/useLocale';
import styles from './ProductCard.module.css';

export interface ProductCardProps {
  product: Product;
}

/** A single product tile: image, category, name, rating, price, stock and Add to cart. */
export function ProductCard({ product }: ProductCardProps) {
  const { t } = useTranslation();
  const { formatPrice, localize } = useLocale();

  const name = localize(product.name);
  const categoryLabel = t(`categories.${product.categoryId}`);
  const outOfStock = !product.inStock;

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <img
          className={styles.image}
          src={assetUrl(`images/products/${product.image}`)}
          alt={localize(product.imageAlt)}
          width={400}
          height={300}
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className={styles.body}>
        <div className={styles.meta}>
          <Badge>{categoryLabel}</Badge>
          {outOfStock && <Badge tone="danger">{t('catalog.card.outOfStock')}</Badge>}
        </div>

        <h3 className={styles.name}>{name}</h3>

        <Rating value={product.rating} count={product.ratingCount} />

        <p className={styles.price}>{formatPrice(product.price)}</p>

        <div className={styles.actions}>
          {!outOfStock && <AddToCartControl product={product} name={name} />}
        </div>
      </div>
    </article>
  );
}
