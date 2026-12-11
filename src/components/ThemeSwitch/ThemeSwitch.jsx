import { cx } from '../../lib/cx.js';
import { useI18n } from '../../hooks/useI18n.js';
import { SunIcon, MoonIcon } from '../Icons/Icons.jsx';
import './ThemeSwitch.css';

export default function ThemeSwitch({ checked, onChange }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={t('themeSwitch.aria')}
      className={cx('theme-switch', checked && 'theme-switch--on')}
      onClick={() => onChange(!checked)}
    >
      <span className="theme-switch__track" aria-hidden="true">
        <span className="theme-switch__thumb">
          <SunIcon className="theme-switch__icon theme-switch__icon--sun" />
          <MoonIcon className="theme-switch__icon theme-switch__icon--moon" />
        </span>
      </span>
    </button>
  );
}
