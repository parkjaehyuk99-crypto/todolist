import { describe, it, expect } from 'vitest';
import { ymd, dayOffset, dueMs, dateLabel, formatRemaining } from './date.js';

describe('date', () => {
  it('ymd pads month and day', () => {
    expect(ymd(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
  it('dayOffset crosses month boundaries', () => {
    expect(dayOffset(1, new Date(2026, 0, 31))).toBe('2026-02-01');
    expect(dayOffset(-1, new Date(2026, 2, 1))).toBe('2026-02-28');
  });
  it('dayOffset does not mutate base', () => {
    const base = new Date(2026, 0, 31, 10, 0);
    const before = base.getTime();
    dayOffset(5, base);
    expect(base.getTime()).toBe(before);
  });
  it('dayOffset uses local date (TZ=Asia/Seoul regression)', () => {
    expect(dayOffset(0, new Date(2026, 5, 10, 0, 30))).toBe('2026-06-10');
  });
  it('dueMs', () => {
    expect(dueMs({ date: '2026-06-10', time: '' })).toBe(new Date(2026, 5, 10, 23, 59).getTime());
    expect(dueMs({ date: '2026-06-10', time: '08:15' })).toBe(new Date(2026, 5, 10, 8, 15).getTime());
    expect(dueMs({ date: '', time: '08:15' })).toBeNull();
  });
  it('dateLabel', () => {
    expect(dateLabel('2026-12-09', '10:00')).toBe('Dec 9, 10:00');
    expect(dateLabel('2026-12-09', '')).toBe('Dec 9');
    expect(dateLabel('', '')).toBe('');
  });
  it('formatRemaining', () => {
    expect(formatRemaining(30 * 60000)).toBe('in 30m');
    expect(formatRemaining(10000)).toBe('in 1m');
    expect(formatRemaining(90 * 60000)).toBe('in 1h');
    expect(formatRemaining(25 * 3600000)).toBe('in 1d');
  });
});
