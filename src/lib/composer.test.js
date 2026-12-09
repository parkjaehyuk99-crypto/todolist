import { describe, it, expect } from 'vitest';
import {
  getFlow, currentStep, primaryLabel, composerReducer, initialComposer, TITLE_ERROR, COMPOSER_ACTIONS as A,
  buildTaskFields, stepSummary,
} from './composer.js';
import { todayYmd } from './date.js';

const S = (o = {}) => ({ ...initialComposer, ...o, values: { ...initialComposer.values, ...(o.values || {}) } });

describe('getFlow', () => {
  it('uses the fixed order', () => {
    expect(getFlow(['meta', 'details'])).toEqual(['title', 'details', 'meta']);
  });
});

describe('primaryLabel', () => {
  it('no steps: ADD! / SAVE!', () => {
    expect(primaryLabel(S())).toBe('ADD!');
    expect(primaryLabel(S({ editingId: 'a' }))).toBe('SAVE!');
  });
  it('steps picked at step 0: NEXT!', () => {
    expect(primaryLabel(S({ selected: ['details'] }))).toBe('NEXT!');
  });
  it('last step: LIST UP! / SAVE!', () => {
    expect(primaryLabel(S({ selected: ['details'], stepIndex: 1 }))).toBe('LIST UP!');
    expect(primaryLabel(S({ selected: ['details'], stepIndex: 1, editingId: 'a' }))).toBe('SAVE!');
  });
});

describe('composerReducer', () => {
  it('GO_TO / NEXT with empty title gives error', () => {
    const s = S({ selected: ['details'] });
    expect(composerReducer(s, { type: A.NEXT })).toMatchObject({ stepIndex: 0, error: TITLE_ERROR });
    expect(composerReducer(s, { type: A.GO_TO, index: 1 })).toMatchObject({ stepIndex: 0, error: TITLE_ERROR });
  });
  it('GO_TO clamps', () => {
    const s = S({ selected: ['details'], values: { title: 'a' } });
    expect(composerReducer(s, { type: A.GO_TO, index: 9 }).stepIndex).toBe(1);
    expect(composerReducer(s, { type: A.GO_TO, index: -3 }).stepIndex).toBe(0);
  });
  it('SET_FIELD title clears error', () => {
    const s = S({ error: TITLE_ERROR });
    expect(composerReducer(s, { type: A.SET_FIELD, name: 'title', value: 'x' }).error).toBe('');
  });
  it('RESET lands on the title step even from a later step (post-reset focus target differs from the pre-reset one)', () => {
    const s = S({ selected: ['details', 'deadline'], stepIndex: 2, editingId: 'a', values: { title: 'a' } });
    expect(currentStep(s)).toBe('deadline');
    expect(currentStep(composerReducer(s, { type: A.RESET }))).toBe('title');
  });
  it('START_EDIT selects steps that have values', () => {
    const task = { id: 'a', title: 't', detail: 'd', date: '', time: '10:00', category: 'Personal', priority: 'middle' };
    const s = composerReducer(initialComposer, { type: A.START_EDIT, task });
    expect(s.selected).toEqual(['details', 'deadline']);
    expect(s.editingId).toBe('a');
  });
});

describe('buildTaskFields', () => {
  const base = new Date(2026, 5, 10, 9, 0);
  it('unselected steps fall back to defaults', () => {
    const s = S({ values: { title: 'a', detail: 'd', date: '2026-01-01', category: 'Work', priority: 'high' } });
    expect(buildTaskFields(s, base)).toEqual({ title: 'a', detail: '', date: '', time: '', category: 'Personal', priority: 'middle' });
  });
  it('time only fills date with today', () => {
    const s = S({ selected: ['deadline'], values: { title: 'a', time: '08:00' } });
    expect(buildTaskFields(s, base).date).toBe(todayYmd(base));
  });
  it('empty title gives null', () => {
    expect(buildTaskFields(S({ values: { title: '  ' } }), base)).toBeNull();
  });
  it('trims values', () => {
    const s = S({ selected: ['details'], values: { title: '  a ', detail: ' b ' } });
    expect(buildTaskFields(s, base)).toMatchObject({ title: 'a', detail: 'b' });
  });
});

describe('stepSummary', () => {
  const v = initialComposer.values;
  it('empty placeholders', () => {
    expect(stepSummary('title', v)).toEqual({ text: 'No title yet', empty: true });
    expect(stepSummary('details', v)).toEqual({ text: 'No details', empty: true });
    expect(stepSummary('deadline', v)).toEqual({ text: 'No deadline', empty: true });
  });
  it('meta summary', () => {
    expect(stepSummary('meta', v).text).toBe('Personal · MIDDLE');
  });
});
