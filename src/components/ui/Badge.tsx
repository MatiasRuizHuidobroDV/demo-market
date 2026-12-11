import type { ReactNode } from 'react';
import { cx } from './cx';
import styles from './Badge.module.css';

export interface BadgeProps {
  tone?: 'neutral' | 'success' | 'danger' | 'warning';
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = 'neutral', children, className }: BadgeProps) {
  return <span className={cx(styles.badge, styles[tone], className)}>{children}</span>;
}
