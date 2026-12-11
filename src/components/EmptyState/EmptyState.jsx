import { useI18n } from '../../hooks/useI18n.js';
import './EmptyState.css';

export default function EmptyState({ filter }) {
  const { t } = useI18n();
  return (
    <div className="empty-state">
      <svg
        className="empty-state__art"
        viewBox="0 0 160 140"
        width="140"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="52" y="62" width="60" height="64" rx="6" fill="currentColor" stroke="none" />
        <rect className="empty-state__mug-body" x="46" y="56" width="60" height="64" rx="6" />
        <path d="M106 70h10a12 12 0 0 1 0 24h-10" />
        <path d="M62 44c-6-8 6-12 0-20M76 44c-6-8 6-12 0-20M90 44c-6-8 6-12 0-20" />
        <path d="M36 124H124" />
        <path transform="translate(118 18) scale(.9)" fill="currentColor" stroke="none" d="M12 0C12.8 7 17 11.2 24 12C17 12.8 12.8 17 12 24C11.2 17 7 12.8 0 12C7 11.2 11.2 7 12 0Z" />
        <path transform="translate(22 40) scale(.6)" fill="currentColor" stroke="none" d="M12 0C12.8 7 17 11.2 24 12C17 12.8 12.8 17 12 24C11.2 17 7 12.8 0 12C7 11.2 11.2 7 12 0Z" />
      </svg>
      <p className="empty-state__text">{t(`empty.${filter}`)}</p>
    </div>
  );
}
