import { cx } from '../../lib/cx.js';
import { useI18n } from '../../hooks/useI18n.js';
import './PriorityBadge.css';

export default function PriorityBadge({ priority }) {
  const { t } = useI18n();
  const high = priority === 'high';
  const middle = priority === 'middle';
  const low = priority === 'low';
  return (
    <span className={cx('priority-badge', high && 'priority-badge--high', middle && 'priority-badge--middle', low && 'priority-badge--low')}>
      <span className="sr-only">{t('priorityBadge.sr')}</span>
      {t(`priority.${priority}.badge`)}
    </span>
  );
}
