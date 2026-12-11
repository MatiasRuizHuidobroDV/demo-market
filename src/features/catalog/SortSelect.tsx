import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { CATALOG_SORTS, type CatalogSort } from './filtering';
import styles from './SortSelect.module.css';

export interface SortSelectProps {
  value: CatalogSort;
  onChange(sort: CatalogSort): void;
}

/** Native sort dropdown. Options are localized under `catalog.sort.*`. */
export function SortSelect({ value, onChange }: SortSelectProps) {
  const { t } = useTranslation();
  const id = useId();

  return (
    <div className={styles.wrapper}>
      <label htmlFor={id} className={styles.label}>
        {t('catalog.sort.label')}
      </label>
      <select
        id={id}
        className={styles.select}
        value={value}
        onChange={(event) => onChange(event.target.value as CatalogSort)}
      >
        {CATALOG_SORTS.map((sort) => (
          <option key={sort} value={sort}>
            {t(`catalog.sort.options.${sort}`)}
          </option>
        ))}
      </select>
    </div>
  );
}
