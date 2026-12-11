import { useEffect, useState } from 'react';
import { detectLang, translator } from '../lib/i18n.js';
import { loadLang, saveLang } from '../lib/storage.js';

// useTheme과 같은 모양: 저장값을 먼저 읽고, 없으면 브라우저 언어로 떨어진다.
export function useLang() {
  const [lang, setLang] = useState(() => loadLang() ?? detectLang());

  // <html lang>은 스크린리더 발음과 브라우저 번역 배너를 좌우한다.
  // index.html 인라인 스크립트가 첫 페인트 전에 같은 값을 미리 넣어 둔다.
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = translator(lang)('app.documentTitle');
  }, [lang]);

  const toggle = () => {
    const next = lang === 'ko' ? 'en' : 'ko';
    setLang(next);
    saveLang(next);
  };

  return { lang, t: translator(lang), toggle };
}
