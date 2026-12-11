import { FILTERS } from '../../lib/tasks.js';
import { useI18n } from '../../hooks/useI18n.js';
import FilterButton from '../FilterButton/FilterButton.jsx';
import './FilterBar.css';

export default function FilterBar({ filter, counts, onChange }) {
  const { t } = useI18n();
  return (
    <div className="filter-bar" role="group" aria-label={t('filterBar.aria')}>
      {FILTERS.map(id => (
        <FilterButton
          key={id}
          id={id}
          label={t(`filter.${id}`)}
          count={counts[id]}
          active={filter === id}
          onClick={() => onChange(id)}
        />
      ))}
    </div>
  );
}
