import { cx } from '../../lib/cx.js';
import { PRIORITY_LABEL } from '../../lib/tasks.js';
import './PriorityBadge.css';

export default function PriorityBadge({ priority }) {
  const high = priority === 'high';
  const middle = priority === 'middle';
  const low = priority === 'low';
  return (
    <span className={cx('priority-badge', high && 'priority-badge--high', middle && 'priority-badge--middle', low && 'priority-badge--low')}>
      <span className="sr-only">Priority: </span>
      {PRIORITY_LABEL[priority]}
    </span>
  );
}
