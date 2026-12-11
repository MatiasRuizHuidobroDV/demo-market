import type { ReactNode } from 'react';
import { cx } from '@/components/ui/cx';
import styles from './Container.module.css';

export interface ContainerProps {
  children: ReactNode;
  className?: string;
}

/** Centres content up to `--container-max` with responsive gutters. */
export function Container({ children, className }: ContainerProps) {
  return <div className={cx(styles.container, className)}>{children}</div>;
}
