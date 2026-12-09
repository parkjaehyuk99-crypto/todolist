import { FILTERS } from '../../lib/tasks.js';
import FilterButton from '../FilterButton/FilterButton.jsx';
import './FilterBar.css';

export default function FilterBar({ filter, counts, onChange }) {
  return (
    <div className="filter-bar" role="group" aria-label="Filter tasks">
      {FILTERS.map(f => (
        <FilterButton
          key={f.id}
          id={f.id}
          label={f.label}
          count={counts[f.id]}
          active={filter === f.id}
          onClick={() => onChange(f.id)}
        />
      ))}
    </div>
  );
}
