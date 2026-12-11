import { useTranslation } from 'react-i18next';
import { Container } from '@/components/layout/Container';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { CatalogSection } from '@/features/catalog/CatalogSection';
import { FeaturedCarousel } from '@/features/home/FeaturedCarousel';
import { Hero } from '@/features/home/Hero';
import styles from './App.module.css';

// Page shell: header, hero, featured carousel, catalog, footer.
export function App() {
  const { t } = useTranslation();
  return (
    <>
      <a href="#main" className={styles.skipLink}>
        {t('common.skipToContent')}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className={styles.main}>
        <Container>
          <Hero />
        </Container>
        <div className={styles.section}>
          <Container>
            <FeaturedCarousel />
          </Container>
        </div>
        <Container>
          <CatalogSection />
        </Container>
      </main>
      <Footer />
    </>
  );
}
