import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Button, type ButtonAsButtonProps, type ButtonSize, type ButtonVariant } from './Button';
import { cx } from './cx';
import styles from './IconButton.module.css';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Required: an icon-only button needs an accessible name. */
  'aria-label': string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/** Square, icon-only button. `aria-label` is mandatory. */
export function IconButton({ className, children, ...rest }: IconButtonProps) {
  return (
    <Button {...(rest as ButtonAsButtonProps)} variant={rest.variant ?? 'ghost'} className={cx(styles.iconButton, className)}>
      {children}
    </Button>
  );
}
