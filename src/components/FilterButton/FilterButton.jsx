import { cx } from '../../lib/cx.js';
import Button from '../Button/Button.jsx';
import './FilterButton.css';

export default function FilterButton({ label, count, active, onClick }) {
  return (
    <Button className={cx('filter-button', active && 'filter-button--active')} aria-pressed={active} onClick={onClick}>
      {label} <span className="filter-button__count">{count}</span>
    </Button>
  );
}
