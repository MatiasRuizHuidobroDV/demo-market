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

/** One star, filled from the left by `fraction` (0–1), so every partial star is cut the same way. */
function Star({ fraction }: { fraction: number }) {
  const icon = (
    <svg viewBox="0 0 24 24" className={styles.starIcon} focusable="false">
      <path d={STAR_PATH} fill="currentColor" />
    </svg>
  );
  return (
    <span className={styles.star}>
      {icon}
      {fraction > 0 && (
        <span className={styles.starFill} style={{ width: `${fraction * 100}%` }}>
          {icon}
        </span>
      )}
    </span>
  );
}

export function Rating({ value, count }: RatingProps) {
  const { t } = useTranslation();
  const { formatNumber } = useLocale();
  const clamped = Math.min(STAR_COUNT, Math.max(0, value));

  return (
    <span className={styles.rating}>
      <span
        role="img"
        aria-label={t('common.ratingLabel', { value: formatNumber(clamped), max: STAR_COUNT })}
        className={styles.stars}
      >
        {Array.from({ length: STAR_COUNT }, (_, i) => (
          <Star key={i} fraction={Math.min(1, Math.max(0, clamped - i))} />
        ))}
      </span>
      {count !== undefined && (
        <span className={styles.count}>
          {t('common.ratingCount', { count, formattedCount: formatNumber(count) })}
        </span>
      )}
    </span>
  );
}
