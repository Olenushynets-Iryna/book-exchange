import { useTranslation } from 'react-i18next';
import Icon from '../Icon/Icon';
import useBookFilters from '../../hooks/useBookFilters';
import styles from './SearchBar.module.css';

function SearchBar() {
  const { t } = useTranslation();
  const { filters, setFilters } = useBookFilters();

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      setFilters({ q: event.currentTarget.value.trim() });
    }
  }

  return (
    <label className={styles.search}>
      <Icon className={styles.icon} name="search" strokeWidth="2" />
      <input
        key={filters.q}
        className={styles.input}
        type="search"
        placeholder={t('search.placeholder')}
        defaultValue={filters.q}
        onKeyDown={handleKeyDown}
      />
    </label>
  );
}

export default SearchBar;
