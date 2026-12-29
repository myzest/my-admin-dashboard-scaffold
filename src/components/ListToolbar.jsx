import { useTranslations } from 'use-intl';
import { useId, useState } from 'react';
import { Button } from '@arco-design/web-react';
import { IconFilter } from '@arco-design/web-react/icon';
import styles from './ListToolbar.module.css';

export default function ListToolbar({ children, actions, activeFilterCount = 0 }) {
  const t = useTranslations();
  const [isExpanded, setIsExpanded] = useState(false);
  const filtersId = useId();

  return (
    <div className={styles.toolbar}>
      <Button
        icon={<IconFilter />}
        className={styles.toggle}
        aria-expanded={isExpanded}
        aria-controls={filtersId}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? t('common.hideFilters') : t('common.filters')}
        {activeFilterCount ? t('common.filterCount', { count: activeFilterCount }) : ''}
      </Button>
      <div id={filtersId} className={styles.filters} data-expanded={isExpanded}>
        {children}
      </div>
      <div className={styles.actions}>{actions}</div>
    </div>
  );
}
