import { cx } from '../../lib/cx.js';
import { stepSummary } from '../../lib/composer.js';
import { useI18n } from '../../hooks/useI18n.js';
import { CheckIcon } from '../Icons/Icons.jsx';
import './StepNav.css';

export default function StepNav({ flow, stepIndex, values, onGo }) {
  const { lang, t } = useI18n();
  return (
    <nav className="step-nav" aria-label={t('stepNav.aria')}>
      <p className="step-nav__label">
        {t('stepNav.progress', {
          index: stepIndex + 1,
          total: flow.length,
          label: t(`step.${flow[stepIndex]}`).toUpperCase(),
        })}
      </p>
      {flow.length > 1 && (
        <div className="step-nav__progress" aria-hidden="true">
          <span className="step-nav__progress-fill" style={{ width: `${(stepIndex / (flow.length - 1)) * 100}%` }} />
        </div>
      )}
      <ol className="step-nav__list">
        {flow.map((id, i) => {
          const s = stepSummary(id, values, lang);
          const current = i === stepIndex;
          const done = i < stepIndex;
          return (
            <li key={id} className={cx('step-nav__item', current && 'step-nav__item--current', done && 'step-nav__item--done')}>
              <button type="button" className="step-nav__button" aria-current={current ? 'step' : undefined} onClick={() => onGo(i)}>
                <span className="step-nav__index" aria-hidden="true">
                  {done ? <CheckIcon className="step-nav__check" /> : i + 1}
                </span>
                <span className="step-nav__name">{t(`step.${id}`)}</span>
                <span className={cx('step-nav__value', s.empty && 'step-nav__value--empty')}>{s.text}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
