import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { SITE_NAME, assetUrl } from '@/config/site';
import { CART_TRIGGER_ID } from '@/features/cart/CartPanel';
import { useCart } from '@/features/cart/useCart';
import { Container } from './Container';
import { DemoBanner } from './DemoBanner';
import { LanguageSelector } from './LanguageSelector';
import styles from './Header.module.css';

/** Sticky site header: brand, cart, language selector and the demo banner. */
export function Header() {
  const { t } = useTranslation();
  const { count, openCart } = useCart();

  return (
    <header className={styles.header}>
      <Container className={styles.topRow}>
        <a href={assetUrl('')} className={styles.brand}>
          <Icon name="d20" className={styles.brandIcon} />
          {SITE_NAME}
        </a>
        <div className={styles.actions}>
          <Button id={CART_TRIGGER_ID} variant="secondary" size="sm" onClick={openCart}>
            <Icon name="cart" />
            {t('cart.button')}
            <Badge key={count} className={count > 0 ? styles.badgeBump : undefined}>
              {count}
            </Badge>
          </Button>
          <LanguageSelector />
        </div>
      </Container>
      <DemoBanner />
    </header>
  );
}
