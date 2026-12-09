import { cx } from '../../lib/cx.js';
import Button from '../Button/Button.jsx';
import './Toast.css';

export default function Toast({ message, visible, onUndo }) {
  return (
    <div className={cx('toast', visible && 'toast--visible')} role="status" aria-live="polite">
      <span className="toast__text">{message}</span>
      <Button className="toast__action" onClick={onUndo}>UNDO</Button>
    </div>
  );
}
