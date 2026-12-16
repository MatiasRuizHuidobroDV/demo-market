import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { DONATION_URL } from '@/config/site';
import { useLocale } from '@/i18n/useLocale';
import { useCart } from './useCart';
import type { CartItem } from './cartState';
import styles from './CartPanel.module.css';

const TITLE_ID = 'cart-panel-title';

/** id of the header button that opens the panel; focus returns there when the panel closes. */
export const CART_TRIGGER_ID = 'cart-trigger';

/**
 * The cart and checkout panel, sliding in from the right. It opens automatically when an item is
 * added, so shoppers see what changed. It is not modal: the page behind stays scrollable and
 * usable, and Escape or Close dismisses it.
 * Checkout's only outbound action is the optional donate link.
 */
export function CartPanel() {
  const { t } = useTranslation();
  const { formatPrice, localize } = useLocale();
  const { items, total, isOpen, step, setQuantity, removeItem, closeCart, setStep } = useCart();
  const panelRef = useRef<HTMLElement>(null);

  // Opening moves focus into the panel so the change is announced to screen readers.
  useEffect(() => {
    if (!isOpen) return;
    panelRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      closeCart();
      document.getElementById(CART_TRIGGER_ID)?.focus();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeCart]);

  function dismiss() {
    closeCart();
    document.getElementById(CART_TRIGGER_ID)?.focus();
  }

  // Closing after the donate click, as in BuyDialog: the link must stay connected until the
  // browser follows it.
  function handleDonateClick() {
    window.setTimeout(closeCart, 0);
  }

  if (!isOpen) return null;

  const title = step === 'cart' ? t('cart.title') : t('cart.checkout.title');

  return (
    <section
      ref={panelRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby={TITLE_ID}
      tabIndex={-1}
      className={styles.panel}
    >
      <h2 id={TITLE_ID} className={styles.title}>
        {title}
      </h2>

      {step === 'cart' && (
        <>
          {items.length === 0 ? (
            <p className={styles.body}>{t('cart.empty')}</p>
          ) : (
            <ul className={styles.list}>
              {items.map((item) => (
                <CartLine
                  key={item.product.id}
                  item={item}
                  name={localize(item.product.name)}
                  onQuantity={(quantity) => setQuantity(item.product.id, quantity)}
                  onRemove={() => removeItem(item.product.id)}
                />
              ))}
            </ul>
          )}

          <p className={styles.total}>
            <span>{t('cart.total')}</span>
            <span>{formatPrice(total)}</span>
          </p>

          <div className={styles.actions}>
            <Button variant="secondary" onClick={dismiss}>
              {t('common.close')}
            </Button>
            <Button
              variant="primary"
              disabled={items.length === 0}
              onClick={() => setStep('checkout')}
            >
              {t('cart.checkout.button')}
              <Icon name="arrowRight" />
            </Button>
          </div>
        </>
      )}

      {step === 'checkout' && (
        <>
          <p className={styles.body}>{t('cart.checkout.body')}</p>

          <ul className={styles.summary}>
            {items.map((item) => (
              <li key={item.product.id} className={styles.summaryRow}>
                <span>
                  {t('cart.checkout.line', {
                    name: localize(item.product.name),
                    quantity: item.quantity,
                  })}
                </span>
                <span>{formatPrice(item.product.price * item.quantity)}</span>
              </li>
            ))}
          </ul>

          <p className={styles.total}>
            <span>{t('cart.total')}</span>
            <span>{formatPrice(total)}</span>
          </p>

          <div className={styles.actions}>
            <Button variant="secondary" onClick={() => setStep('cart')}>
              <Icon name="arrowLeft" />
              {t('cart.checkout.back')}
            </Button>
            <Button
              variant="primary"
              href={DONATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleDonateClick}
            >
              {t('cart.checkout.donate')}
              <Icon name="externalLink" />
            </Button>
          </div>
        </>
      )}
    </section>
  );
}

interface CartLineProps {
  item: CartItem;
  name: string;
  onQuantity(quantity: number): void;
  onRemove(): void;
}

function CartLine({ item, name, onQuantity, onRemove }: CartLineProps) {
  const { t } = useTranslation();
  const { formatPrice } = useLocale();

  return (
    <li className={styles.line}>
      <div className={styles.lineInfo}>
        <span className={styles.lineName}>{name}</span>
        <span className={styles.lineUnit}>{formatPrice(item.product.price)}</span>
      </div>

      <div className={styles.stepper}>
        <Button
          variant="secondary"
          size="sm"
          aria-label={t('cart.decrease', { product: name })}
          onClick={() => onQuantity(item.quantity - 1)}
        >
          <Icon name="minus" />
        </Button>
        <span className={styles.quantity}>{item.quantity}</span>
        <Button
          variant="secondary"
          size="sm"
          aria-label={t('cart.increase', { product: name })}
          onClick={() => onQuantity(item.quantity + 1)}
        >
          <Icon name="plus" />
        </Button>
      </div>

      <span className={styles.lineTotal}>{formatPrice(item.product.price * item.quantity)}</span>

      <Button
        variant="ghost"
        size="sm"
        aria-label={t('cart.removeProduct', { product: name })}
        title={t('cart.remove')}
        onClick={onRemove}
      >
        <Icon name="trash" />
        <span className={styles.visuallyHidden}>{t('cart.remove')}</span>
      </Button>
    </li>
  );
}
