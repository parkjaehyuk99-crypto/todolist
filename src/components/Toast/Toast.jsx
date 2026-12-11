import { cx } from '../../lib/cx.js';
import { useI18n } from '../../hooks/useI18n.js';
import Button from '../Button/Button.jsx';
import './Toast.css';

export default function Toast({ message, visible, onUndo }) {
  const { t } = useI18n();
  return (
    <div className={cx('toast', visible && 'toast--visible')} role="status" aria-live="polite">
      <span className="toast__text">{message}</span>
      <Button className="toast__action" onClick={onUndo}>{t('toast.undo')}</Button>
    </div>
  );
}
