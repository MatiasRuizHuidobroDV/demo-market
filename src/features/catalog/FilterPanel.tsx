import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import type { CatalogFilters } from './filtering';
import styles from './FilterPanel.module.css';

export interface FilterCategory {
  id: string;
  /** Products in this category across the whole catalog. */
  count: number;
}

export interface FilterPanelProps {
  filters: CatalogFilters;
  categories: FilterCategory[];
  onChange(patch: Partial<CatalogFilters>): void;
  onReset(): void;
}

const RATING_OPTIONS = ['3', '4', '4.5'] as const;

function parseOptionalNumber(raw: string): number | undefined {
  if (raw.trim() === '') return undefined;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : undefined;
}

/** Category, price, rating and stock filters. Used in the desktop sidebar and mobile drawer. */
export function FilterPanel({ filters, categories, onChange, onReset }: FilterPanelProps) {
  const { t } = useTranslation();
  const ids = useId();

  function toggleCategory(id: string) {
    const selected = filters.categories.includes(id)
      ? filters.categories.filter((c) => c !== id)
      : [...filters.categories, id];
    onChange({ categories: selected });
  }

  return (
    <div className={styles.panel}>
      <fieldset className={styles.group}>
        <legend className={styles.legend}>{t('catalog.filters.category')}</legend>
        {categories.map((category) => (
          <label key={category.id} className={styles.option}>
            <input
              type="checkbox"
              checked={filters.categories.includes(category.id)}
              onChange={() => toggleCategory(category.id)}
            />
            <span>
              {t('catalog.filters.categoryWithCount', {
                label: t(`categories.${category.id}`),
                count: category.count,
              })}
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>{t('catalog.filters.price')}</legend>
        <div className={styles.priceRow}>
          <label className={styles.stacked}>
            <span>{t('catalog.filters.minPrice')}</span>
            <input
              id={`${ids}-min`}
              type="number"
              inputMode="decimal"
              min={0}
              step={1}
              value={filters.minPrice ?? ''}
              onChange={(event) => onChange({ minPrice: parseOptionalNumber(event.target.value) })}
            />
          </label>
          <label className={styles.stacked}>
            <span>{t('catalog.filters.maxPrice')}</span>
            <input
              id={`${ids}-max`}
              type="number"
              inputMode="decimal"
              min={0}
              step={1}
              value={filters.maxPrice ?? ''}
              onChange={(event) => onChange({ maxPrice: parseOptionalNumber(event.target.value) })}
            />
          </label>
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>{t('catalog.filters.rating')}</legend>
        <select
          className={styles.select}
          aria-label={t('catalog.filters.rating')}
          value={filters.minRating === undefined ? '' : String(filters.minRating)}
          onChange={(event) =>
            onChange({
              minRating: event.target.value === '' ? undefined : Number(event.target.value),
            })
          }
        >
          <option value="">{t('catalog.filters.ratingAny')}</option>
          {RATING_OPTIONS.map((value) => (
            <option key={value} value={value}>
              {t('catalog.filters.ratingOption', { value })}
            </option>
          ))}
        </select>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>{t('catalog.filters.availability')}</legend>
        <label className={styles.option}>
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(event) => onChange({ inStockOnly: event.target.checked })}
          />
          <span>{t('catalog.filters.inStockOnly')}</span>
        </label>
      </fieldset>

      <Button variant="secondary" size="sm" fullWidth onClick={onReset}>
        {t('catalog.filters.reset')}
      </Button>
    </div>
  );
}
