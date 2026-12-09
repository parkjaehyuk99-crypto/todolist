import { cx } from '../../lib/cx.js';
import { OPTIONAL_STEPS } from '../../lib/composer.js';
import { CheckIcon } from '../Icons/Icons.jsx';
import './StepPicker.css';

export default function StepPicker({ selected, onToggle }) {
  return (
    <fieldset className="step-picker" aria-describedby="step-picker-hint">
      <legend className="step-picker__legend">Add more steps</legend>
      <ul className="step-picker__list">
        {OPTIONAL_STEPS.map(s => {
          const on = selected.includes(s.id);
          return (
            <li key={s.id} className="step-picker__item">
              <label className={cx('step-picker__option', on && 'step-picker__option--checked')}>
                <input type="checkbox" className="step-picker__input" checked={on} onChange={() => onToggle(s.id)} />
                <span className="step-picker__box" aria-hidden="true">
                  <CheckIcon className="step-picker__check" />
                </span>
                <span className="step-picker__text">{s.label}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <p id="step-picker-hint" className="step-picker__hint">
        {selected.length
          ? `${selected.length + 1} steps picked — press NEXT!`
          : 'Nothing picked — ADD! saves right away.'}
      </p>
    </fieldset>
  );
}
