import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { cx } from '@/components/ui/cx';
import type { Product } from '@/data/types';
import { useCart } from './useCart';
import { MAX_QUANTITY } from './cartState';
import styles from './AddToCartControl.module.css';

/** How long the Add to cart button plays its click animation before the stepper replaces it. */
const ADD_ANIMATION_MS = 300;

export interface AddToCartControlProps {
  product: Product;
  /** Localized product name, used in accessible labels. */
  name: string;
}

/**
 * "Add to cart" until the product is in the cart, then a − [quantity] + stepper.
 * The quantity input can be typed into; the cart is updated as soon as a valid number is entered.
 */
export function AddToCartControl({ product, name }: AddToCartControlProps) {
  const { t } = useTranslation();
  const { items, addItem, setQuantity } = useCart();
  const quantity = items.find((item) => item.product.id === product.id)?.quantity ?? 0;

  // Text the user is typing into the input; null means "show the cart quantity".
  const [draft, setDraft] = useState<string | null>(null);
  const [animating, setAnimating] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function handleAdd() {
    addItem(product);
    setAnimating(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAnimating(false), ADD_ANIMATION_MS);
  }

  function commitDraft() {
    if (draft === null) return;
    setDraft(null);
    const trimmed = draft.trim();
    if (trimmed === '') return; // An empty field reverts to the cart quantity.
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed)) return;
    // 0 or below removes the line, the same as the − button at quantity 1.
    setQuantity(product.id, Math.min(parsed, MAX_QUANTITY));
  }

  if (quantity === 0 || animating) {
    return (
      <Button
        variant="secondary"
        fullWidth
        className={cx(styles.addButton, animating && styles.pop)}
        aria-label={t('catalog.card.addProductToCart', { product: name })}
        onClick={handleAdd}
      >
        <Icon name="cart" />
        {t('catalog.card.addToCart')}
      </Button>
    );
  }

  return (
    <div
      className={cx(styles.stepper, styles.enter)}
      role="group"
      aria-label={t('catalog.card.quantityOf', { product: name })}
    >
      <Button
        variant="secondary"
        size="sm"
        aria-label={t('catalog.card.decreaseQuantity', { product: name })}
        onClick={() => setQuantity(product.id, quantity - 1)}
      >
        <Icon name={quantity === 1 ? 'trash' : 'minus'} />
      </Button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_QUANTITY}
        className={styles.input}
        aria-label={t('catalog.card.quantityOf', { product: name })}
        value={draft ?? String(quantity)}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          const parsed = Number(next);
          if (next.trim() !== '' && Number.isInteger(parsed) && parsed >= 1) {
            setQuantity(product.id, Math.min(parsed, MAX_QUANTITY));
          }
        }}
        onBlur={commitDraft}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commitDraft();
        }}
      />
      <Button
        variant="secondary"
        size="sm"
        aria-label={t('catalog.card.increaseQuantity', { product: name })}
        disabled={quantity >= MAX_QUANTITY}
        onClick={() => setQuantity(product.id, quantity + 1)}
      >
        <Icon name="plus" />
      </Button>
    </div>
  );
}
