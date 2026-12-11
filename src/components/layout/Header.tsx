import { SITE_NAME, assetUrl } from '@/config/site';
import { Container } from './Container';
import { DemoBanner } from './DemoBanner';
import { LanguageSelector } from './LanguageSelector';
import styles from './Header.module.css';

/** Sticky site header: brand, language selector and the demo banner. */
export function Header() {
  return (
    <header className={styles.header}>
      <Container className={styles.topRow}>
        <a href={assetUrl('')} className={styles.brand}>
          {SITE_NAME}
        </a>
        <LanguageSelector />
      </Container>
      <DemoBanner />
    </header>
  );
}
