import { cx } from '../../lib/cx.js';
import './Button.css';

export default function Button({ variant = 'default', className, type = 'button', children, ...rest }) {
  const primary = variant === 'primary';
  return (
    <button type={type} className={cx('button', primary && 'button--primary', className)} {...rest}>
      {children}
    </button>
  );
}
