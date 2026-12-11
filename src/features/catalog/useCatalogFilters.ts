import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getCategories } from '@/data/productRepository';
import type { Product } from '@/data/types';
import { useLocale } from '@/i18n/useLocale';
import { DEFAULT_FILTERS, filterProducts, type CatalogFilters } from './filtering';
import { parseFilters, serializeFilters } from './urlState';

export const SEARCH_DEBOUNCE_MS = 200;

export interface UseCatalogFiltersResult {
  /** Committed filters (the query here is the debounced value). */
  filters: CatalogFilters;
  /** Merges a patch into the filters. */
  setFilters(patch: Partial<CatalogFilters>): void;
  /** Search text as typed, before the debounce. */
  draftQuery: string;
  /** Updates the search text; the filters' query follows after the debounce. */
  setDraftQuery(text: string): void;
  /** Restores every filter (and the search text) to the defaults. */
  reset(): void;
  /** Number of active filters, for the "Filters (n)" button. Sort is not counted. */
  activeCount: number;
  /** Products matching the committed filters, in display order. */
  results: Product[];
}

/**
 * Catalog filter state. The initial state comes from the URL, and every committed change is
 * mirrored back with `history.replaceState` so filtered views can be shared.
 */
export function useCatalogFilters(products: Product[]): UseCatalogFiltersResult {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const categoryIds = useMemo(() => getCategories().map((c) => c.id), []);

  const [filters, setFiltersState] = useState<CatalogFilters>(() =>
    parseFilters(window.location.search, categoryIds),
  );
  const [draftQuery, setDraftQuery] = useState(filters.query);

  const setFilters = useCallback((patch: Partial<CatalogFilters>) => {
    setFiltersState((current) => ({ ...current, ...patch }));
  }, []);

  // Debounce the search text into the committed query.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFiltersState((current) =>
        current.query === draftQuery ? current : { ...current, query: draftQuery },
      );
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [draftQuery]);

  // Mirror the committed filters into the URL without adding history entries.
  useEffect(() => {
    const qs = serializeFilters(filters);
    const url = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', url);
  }, [filters]);

  const reset = useCallback(() => {
    setDraftQuery('');
    setFiltersState(DEFAULT_FILTERS);
  }, []);

  const categoryLabel = useCallback((id: string) => t(`categories.${id}`), [t]);

  const results = useMemo(
    () => filterProducts(products, filters, locale, categoryLabel),
    [products, filters, locale, categoryLabel],
  );

  const activeCount =
    (filters.query !== '' ? 1 : 0) +
    filters.categories.length +
    (filters.minPrice !== undefined ? 1 : 0) +
    (filters.maxPrice !== undefined ? 1 : 0) +
    (filters.minRating !== undefined ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0);

  return { filters, setFilters, draftQuery, setDraftQuery, reset, activeCount, results };
}
