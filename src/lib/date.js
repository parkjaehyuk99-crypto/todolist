import { DATE_LOCALE, DEFAULT_LANG, translator } from './i18n.js';

export const pad = n => String(n).padStart(2, '0');

export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function dayOffset(n, base = new Date()) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + n);
  return ymd(d);
}

export const todayYmd = (base = new Date()) => ymd(base);

function parseLocal(date, time) {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time ? time.split(':').map(Number) : [23, 59];
  return new Date(y, m - 1, d, hh, mm);
}

export function dueMs(t) {
  if (!t || !t.date) return null;
  const ms = parseLocal(t.date, t.time).getTime();
  return Number.isNaN(ms) ? null : ms;
}

export function dateLabel(date, time, lang = DEFAULT_LANG) {
  if (!date) return time || '';
  const d = parseLocal(date, '');
  if (Number.isNaN(d.getTime())) return time || '';
  // 로케일을 생략하면 실행 환경 설정을 따라가므로 반드시 언어별 로케일을 넘긴다.
  const text = d.toLocaleDateString(DATE_LOCALE[lang] ?? DATE_LOCALE[DEFAULT_LANG], { month: 'short', day: 'numeric' });
  return time ? translator(lang)('date.dateTime', { date: text, time }) : text;
}

export function formatRemaining(ms, lang = DEFAULT_LANG) {
  const t = translator(lang);
  const m = Math.floor(ms / 60000);
  if (m < 60) return t('remaining.m', { n: Math.max(1, m) });
  if (m < 1440) return t('remaining.h', { n: Math.floor(m / 60) });
  return t('remaining.d', { n: Math.floor(m / 1440) });
}
