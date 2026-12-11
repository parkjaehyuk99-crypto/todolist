import { createContext, useContext } from 'react';
import { DEFAULT_LANG, translator } from '../lib/i18n.js';

// 언어와 번역 함수를 트리 전체에 내려보낸다. 기본값 덕분에 Provider 없이도 영어로 동작한다.
export const LangContext = createContext({ lang: DEFAULT_LANG, t: translator(DEFAULT_LANG) });

export const useI18n = () => useContext(LangContext);
