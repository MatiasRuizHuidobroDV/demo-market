import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Rating } from '@/components/ui/Rating';
import { assetUrl } from '@/config/site';
import type { Product } from '@/data/types';
import { useBuyDialog } from '@/features/buy/useBuyDialog';
import { useLocale } from '@/i18n/useLocale';
import styles from './ProductCard.module.css';

export interface ProductCardProps {
  product: Product;
}

/** A single product tile: image, category, name, rating, price, stock and Buy. */
export function ProductCard({ product }: ProductCardProps) {
  const { t } = useTranslation();
  const { formatPrice, localize } = useLocale();
  const { openBuy } = useBuyDialog();

  const name = localize(product.name);
  const categoryLabel = t(`categories.${product.categoryId}`);
  const outOfStock = !product.inStock;
  const buyLabel = outOfStock ? t('catalog.card.outOfStock') : t('catalog.card.buy');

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

        <Button
          fullWidth
          className={styles.buy}
          aria-label={outOfStock ? buyLabel : t('catalog.card.buyProduct', { product: name })}
          aria-disabled={outOfStock || undefined}
          onClick={(event) => {
            if (outOfStock) return;
            openBuy(product, event.currentTarget);
          }}
        >
          {buyLabel}
        </Button>
      </div>
    </article>
  );
}
