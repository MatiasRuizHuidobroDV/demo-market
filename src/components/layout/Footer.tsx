import { useTranslation } from 'react-i18next';
import { Container } from './Container';
import styles from './Footer.module.css';

/** Site footer with the demo disclaimer and copyright year. */
export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className={styles.footer}>
      <Container className={styles.inner}>
        <p>{t('footer.demoNotice')}</p>
        <p className={styles.copy}>
          {t('footer.copyright', { year: new Date().getFullYear() })}
        </p>
      </Container>
    </footer>
  );
}
