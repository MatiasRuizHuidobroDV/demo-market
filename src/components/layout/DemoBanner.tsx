import { useTranslation } from 'react-i18next';
import { Container } from './Container';
import styles from './DemoBanner.module.css';

/** Site-wide reminder that nothing is for sale. */
export function DemoBanner() {
  const { t } = useTranslation();
  return (
    <div className={styles.strip}>
      <Container>
        <p className={styles.text}>{t('header.demoBanner')}</p>
      </Container>
    </div>
  );
}
