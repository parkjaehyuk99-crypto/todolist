import { describe, it, expect } from 'vitest';
import { LANGS, MESSAGES, detectLang, normalizeLang, translator } from './i18n.js';
import { dateLabel } from './date.js';
import { dueLabel } from './tasks.js';

describe('MESSAGES', () => {
  it('every language has exactly the same key set', () => {
    const en = Object.keys(MESSAGES.en).sort();
    for (const lang of LANGS) {
      expect(Object.keys(MESSAGES[lang]).sort(), `${lang} key set`).toEqual(en);
    }
  });
  it('no message is empty', () => {
    for (const lang of LANGS) {
      for (const [k, v] of Object.entries(MESSAGES[lang])) {
        expect(typeof v, `${lang}.${k}`).toBe('string');
        expect(v.trim().length, `${lang}.${k}`).toBeGreaterThan(0);
      }
    }
  });
});

describe('translator', () => {
  it('returns the same cached instance per language', () => {
    expect(translator('ko')).toBe(translator('ko'));
    expect(translator('ko')).not.toBe(translator('en'));
  });
  it('interpolates named params', () => {
    expect(translator('en')('undo.deleted', { title: 'Bee' })).toBe('Deleted "Bee"');
    // 어순이 뒤집히는 자리라 이름 기반 보간이어야 한다.
    expect(translator('ko')('progress.text', { done: 2, total: 5 })).toBe('5개 중 2개 완료');
  });
  it('leaves unknown placeholders alone', () => {
    expect(translator('en')('undo.deleted', {})).toBe('Deleted "{title}"');
  });
  it('falls back to english, then to the key itself', () => {
    const ko = translator('ko');
    expect(ko('nope.missing.key')).toBe('nope.missing.key');
    // 프로토타입 키가 함수로 새어 나오면 안 된다.
    expect(ko('toString')).toBe('toString');
  });
  it('unknown language falls back to english', () => {
    expect(translator('xx')('due.done')).toBe('Done');
  });
});

describe('detectLang / normalizeLang', () => {
  it('ko-* is korean, everything else english', () => {
    expect(detectLang('ko-KR')).toBe('ko');
    expect(detectLang('ko')).toBe('ko');
    expect(detectLang('en-US')).toBe('en');
    // 인자를 생략하면 기본값이 실제 navigator.language를 읽으므로 여기서는 단언하지 않는다.
    // 값이 없는 경우(빈 문자열 / null)는 영어로 떨어진다.
    expect(detectLang('')).toBe('en');
    expect(detectLang(null)).toBe('en');
  });
  it('normalizeLang only accepts known languages', () => {
    expect(normalizeLang('ko')).toBe('ko');
    expect(normalizeLang('xx')).toBeNull();
    expect(normalizeLang(null)).toBeNull();
  });
});

describe('korean smoke test', () => {
  const mk = (o = {}) => ({
    id: 'x', title: 't', detail: '', date: '', time: '', category: 'Personal', priority: 'middle',
    done: false, doneAt: null, createdAt: 0, sample: false, ...o,
  });
  it('dateLabel uses the ko-KR locale', () => {
    expect(dateLabel('2026-12-09', '10:00', 'ko')).toBe('12월 9일 10:00');
    expect(dateLabel('2026-12-09', '', 'ko')).toBe('12월 9일');
  });
  it('dueLabel in korean', () => {
    const now = new Date(2026, 11, 6, 10, 0).getTime();
    expect(dueLabel(mk({ date: '2026-12-09', time: '10:00' }), now, 'ko').text).toBe('12월 9일 10:00 · 3일 후');
    expect(dueLabel(mk({ date: '2026-12-05', time: '21:00' }), now, 'ko')).toEqual({
      text: '기한 지남 · 12월 5일 21:00',
      overdue: true,
    });
    expect(dueLabel(mk({ done: true }), now, 'ko').text).toBe('완료');
    expect(dueLabel(mk(), now, 'ko').text).toBe('마감 없음');
  });
});
