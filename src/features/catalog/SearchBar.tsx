import { useId, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import styles from './SearchBar.module.css';

export interface SearchBarProps {
  value: string;
  onChange(text: string): void;
}

/** Search field. Escape clears it; the clear button appears once there is text. */
export function SearchBar({ value, onChange }: SearchBarProps) {
  const { t } = useTranslation();
  const inputId = useId();

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' && value !== '') {
      event.preventDefault();
      onChange('');
    }
  }

  return (
    <form role="search" className={styles.search} onSubmit={(event) => event.preventDefault()}>
      <label htmlFor={inputId} className="visually-hidden">
        {t('catalog.search.label')}
      </label>
      <input
        id={inputId}
        type="search"
        className={styles.input}
        placeholder={t('catalog.search.placeholder')}
        value={value}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      {value !== '' && (
        <Button variant="ghost" size="sm" className={styles.clear} onClick={() => onChange('')}>
          {t('catalog.search.clear')}
        </Button>
      )}
    </form>
  );
}
