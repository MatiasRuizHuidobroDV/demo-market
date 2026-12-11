import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { getCategories, getProducts } from '@/data/productRepository';
import { EmptyState } from './EmptyState';
import { FilterPanel, type FilterCategory } from './FilterPanel';
import { ProductGrid } from './ProductGrid';
import { SearchBar } from './SearchBar';
import { SortSelect } from './SortSelect';
import styles from './CatalogSection.module.css';
import { useCatalogFilters } from './useCatalogFilters';
import { useMediaQuery } from './useMediaQuery';

// Breakpoint from 05-design.md: sidebar filters at 900px and wider, drawer below.
const DESKTOP_QUERY = '(min-width: 900px)';
const DRAWER_TITLE_ID = 'filters-drawer-title';

/** The catalog: search, sort, filters (sidebar or drawer), result count and the product grid. */
export function CatalogSection() {
  const { t } = useTranslation();
  const products = useMemo(() => getProducts(), []);
  const categories = useMemo<FilterCategory[]>(
    () =>
      getCategories().map((category) => ({
        id: category.id,
        count: products.filter((p) => p.categoryId === category.id).length,
      })),
    [products],
  );

  const { filters, setFilters, draftQuery, setDraftQuery, reset, activeCount, results } =
    useCatalogFilters(products);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // One FilterPanel instance at a time: the sidebar on desktop, the drawer otherwise.
  const panel = (
    <FilterPanel filters={filters} categories={categories} onChange={setFilters} onReset={reset} />
  );

  return (
    <section id="catalog" aria-labelledby="catalog-heading" className={styles.section}>
      <h2 id="catalog-heading" className={styles.heading}>
        {t('catalog.heading')}
      </h2>

      <div className={styles.toolbar}>
        <SearchBar value={draftQuery} onChange={setDraftQuery} />
        <SortSelect value={filters.sort} onChange={(sort) => setFilters({ sort })} />
        {!isDesktop && (
          <Button variant="secondary" aria-haspopup="dialog" onClick={() => setDrawerOpen(true)}>
            {t('catalog.filters.button', { count: activeCount })}
          </Button>
        )}
      </div>

      <div className={styles.layout}>
        {isDesktop && (
          <aside className={styles.sidebar} aria-label={t('catalog.filters.title')}>
            {panel}
          </aside>
        )}

        <div className={styles.results}>
          <p className={styles.count} aria-live="polite">
            {t('catalog.resultCount', { count: results.length })}
          </p>
          {results.length === 0 ? (
            <EmptyState onReset={reset} />
          ) : (
            <ProductGrid products={results} />
          )}
        </div>
      </div>

      {!isDesktop && (
        <Modal open={drawerOpen} onClose={() => setDrawerOpen(false)} titleId={DRAWER_TITLE_ID}>
          <div className={styles.drawer}>
            <div className={styles.drawerHeader}>
              <h2 id={DRAWER_TITLE_ID} className={styles.drawerTitle}>
                {t('catalog.filters.title')}
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setDrawerOpen(false)}>
                {t('common.close')}
              </Button>
            </div>
            {panel}
            <Button fullWidth onClick={() => setDrawerOpen(false)}>
              {t('catalog.filters.apply', { count: results.length })}
            </Button>
          </div>
        </Modal>
      )}
    </section>
  );
}
