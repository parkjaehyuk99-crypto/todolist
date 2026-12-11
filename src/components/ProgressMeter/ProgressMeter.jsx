import { useI18n } from '../../hooks/useI18n.js';
import './ProgressMeter.css';

export default function ProgressMeter({ done, total }) {
  const { t } = useI18n();
  const pct = total ? (done / total) * 100 : 0;
  return (
    <div className="progress-meter">
      <p className="progress-meter__text">{t('progress.text', { done, total })}</p>
      <div
        className="progress-meter__track"
        role="progressbar"
        aria-label={t('progress.aria')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
      >
        <span className="progress-meter__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
