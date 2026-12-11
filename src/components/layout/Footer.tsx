import { useTranslation } from 'react-i18next';
import { assetUrl } from '@/config/site';
import { Container } from './Container';
import styles from './Footer.module.css';

/** Site footer with the demo disclaimer, copyright year and the Paralelo credit. */
export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className={styles.footer}>
      <Container className={styles.inner}>
        <p>{t('footer.demoNotice')}</p>
        <p className={styles.copy}>
          {t('footer.copyright', { year: new Date().getFullYear() })}
        </p>
        <div className={styles.credit}>
          <span className={styles.creditLabel}>{t('footer.builtBy')}</span>
          <img
            src={assetUrl('images/brand/paralelo-logo.svg')}
            alt={t('footer.paraleloLogoAlt')}
            className={styles.creditLogo}
            width={287}
            height={119}
            loading="lazy"
          />
        </div>
      </Container>
    </footer>
  );
}
