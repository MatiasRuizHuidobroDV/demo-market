import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { cx } from '@/components/ui/cx';
import { assetUrl } from '@/config/site';
import type { Product } from '@/data/types';
import { useBuyDialog } from '@/features/buy/useBuyDialog';
import { useLocale } from '@/i18n/useLocale';
import styles from './CarouselSlide.module.css';

export interface CarouselSlideProps {
  product: Product;
  /** 0-based position in the carousel. */
  position: number;
  total: number;
  active: boolean;
}

/** One featured product. Only the first slide is prioritised for loading. */
export function CarouselSlide({ product, position, total, active }: CarouselSlideProps) {
  const { t } = useTranslation();
  const { formatPrice, localize } = useLocale();
  const { openBuy } = useBuyDialog();

  const name = localize(product.name);
  const outOfStock = !product.inStock;
  const isFirst = position === 0;

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={t('carousel.slideCount', { current: position + 1, total })}
      className={cx(styles.slide, !active && styles.inactive)}
    >
      <div className={styles.media}>
        <img
          className={styles.image}
          src={assetUrl(`images/products/${product.image}`)}
          alt={localize(product.imageAlt)}
          width={400}
          height={300}
          loading={isFirst ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
        />
      </div>

      <div className={styles.info}>
        <h3 className={styles.name}>{name}</h3>
        <p className={styles.description}>{localize(product.description)}</p>
        <p className={styles.price}>{formatPrice(product.price)}</p>
        <Button
          className={styles.buy}
          aria-label={
            outOfStock
              ? t('catalog.card.outOfStock')
              : t('catalog.card.buyProduct', { product: name })
          }
          aria-disabled={outOfStock || undefined}
          onClick={(event) => {
            if (outOfStock) return;
            openBuy(product, event.currentTarget);
          }}
        >
          {outOfStock ? t('catalog.card.outOfStock') : t('catalog.card.buy')}
        </Button>
      </div>
    </div>
  );
}
