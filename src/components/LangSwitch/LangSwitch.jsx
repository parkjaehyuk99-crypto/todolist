import { cx } from '../../lib/cx.js';
import { useI18n } from '../../hooks/useI18n.js';
import './LangSwitch.css';

// 겉모습은 슬라이딩 토글이지만 의미론은 단일 버튼이다.
// role="switch"는 켜짐/꺼짐 의미라 "한국어, 스위치, 꺼짐"처럼 읽혀 뜻이 뒤틀린다.
export default function LangSwitch({ onToggle }) {
  const { lang, t } = useI18n();
  const ko = lang === 'ko';
  return (
    <button
      type="button"
      className={cx('lang-switch', ko && 'lang-switch--ko')}
      aria-label={t('lang.switch.aria')}
      onClick={onToggle}
    >
      <span className="lang-switch__track" aria-hidden="true">
        <span className="lang-switch__option">EN</span>
        <span className="lang-switch__option">KO</span>
        <span className="lang-switch__thumb" />
      </span>
    </button>
  );
}
