import { useTranslation } from 'react-i18next';
import { useLocale } from '@/i18n/useLocale';
import styles from './Rating.module.css';

const STAR_PATH =
  'M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6-4.8-4.6 6.6-.9z';
const STAR_COUNT = 5;

export interface RatingProps {
  /** Average rating, 0–5. */
  value: number;
  /** Number of ratings; shown as text when provided. */
  count?: number;
}

function StarRow() {
  return (
    <span className={styles.starRow}>
      {Array.from({ length: STAR_COUNT }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" className={styles.star} focusable="false">
          <path d={STAR_PATH} fill="currentColor" />
        </svg>
      ))}
    </span>
  );
}

export function Rating({ value, count }: RatingProps) {
  const { t } = useTranslation();
  const { formatNumber } = useLocale();
  const clamped = Math.min(STAR_COUNT, Math.max(0, value));
  const fillPercent = (clamped / STAR_COUNT) * 100;

  return (
    <span className={styles.rating}>
      <span
        role="img"
        aria-label={t('common.ratingLabel', { value: formatNumber(clamped), max: STAR_COUNT })}
        className={styles.stars}
      >
        <span className={styles.base} aria-hidden="true">
          <StarRow />
        </span>
        <span className={styles.fill} style={{ width: `${fillPercent}%` }} aria-hidden="true">
          <StarRow />
        </span>
      </span>
      {count !== undefined && (
        <span className={styles.count}>
          {t('common.ratingCount', { count, formattedCount: formatNumber(count) })}
        </span>
      )}
    </span>
  );
}
