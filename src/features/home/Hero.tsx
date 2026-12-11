import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import styles from './Hero.module.css';

/** Landing hero. Holds the page's only h1. */
export function Hero() {
  const { t } = useTranslation();
  return (
    <div className={styles.hero}>
      <p className={styles.eyebrow}>{t('home.hero.eyebrow')}</p>
      <h1 className={styles.title}>{t('home.hero.title')}</h1>
      <p className={styles.subtitle}>{t('home.hero.subtitle')}</p>
      <Button href="#catalog" size="lg">
        {t('home.hero.cta')}
      </Button>
    </div>
  );
}
