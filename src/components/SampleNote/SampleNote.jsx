import { useI18n } from '../../hooks/useI18n.js';
import './SampleNote.css';

export default function SampleNote({ onClear }) {
  const { t } = useI18n();
  return (
    <p className="sample-note">
      {t('sampleNote.label')}
      <button type="button" className="sample-note__clear" onClick={onClear}>{t('sampleNote.clear')}</button>
    </p>
  );
}
