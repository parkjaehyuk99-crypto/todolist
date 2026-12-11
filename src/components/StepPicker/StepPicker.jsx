import { cx } from '../../lib/cx.js';
import { OPTIONAL_STEPS } from '../../lib/composer.js';
import { useI18n } from '../../hooks/useI18n.js';
import { CheckIcon } from '../Icons/Icons.jsx';
import './StepPicker.css';

export default function StepPicker({ selected, onToggle }) {
  const { t } = useI18n();
  return (
    <fieldset className="step-picker" aria-describedby="step-picker-hint">
      <legend className="step-picker__legend">{t('stepPicker.legend')}</legend>
      <ul className="step-picker__list">
        {OPTIONAL_STEPS.map(id => {
          const on = selected.includes(id);
          return (
            <li key={id} className="step-picker__item">
              <label className={cx('step-picker__option', on && 'step-picker__option--checked')}>
                <input type="checkbox" className="step-picker__input" checked={on} onChange={() => onToggle(id)} />
                <span className="step-picker__box" aria-hidden="true">
                  <CheckIcon className="step-picker__check" />
                </span>
                <span className="step-picker__text">{t(`step.${id}`)}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <p id="step-picker-hint" className="step-picker__hint">
        {selected.length
          ? t('stepPicker.hint.picked', { count: selected.length + 1 })
          : t('stepPicker.hint.none')}
      </p>
    </fieldset>
  );
}
