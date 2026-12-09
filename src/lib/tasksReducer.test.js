import { describe, it, expect } from 'vitest';
import { ACTIONS, tasksReducer, initTasksState } from './tasksReducer.js';
import { seedTasks } from './tasks.js';

const NOW = new Date(2026, 5, 10, 12, 0).getTime();
const mk = (o = {}) => ({
  id: 'x', title: 't', detail: '', date: '', time: '', category: 'Personal', priority: 'middle',
  done: false, doneAt: null, createdAt: 0, sample: false, ...o,
});
const st = (tasks, extra = {}) => ({ tasks, filter: 'all', undo: null, ...extra });

describe('tasksReducer', () => {
  it('initTasksState uses injected loader', () => {
    expect(initTasksState(() => [])).toEqual({ tasks: [], filter: 'all', undo: null });
  });
  it('ADD puts task first', () => {
    const s = tasksReducer(st([mk({ id: 'a' })]), { type: ACTIONS.ADD, task: mk({ id: 'b' }), now: NOW });
    expect(s.tasks.map(t => t.id)).toEqual(['b', 'a']);
  });
  it('ADD resets filter when new task would be hidden', () => {
    const s = tasksReducer(st([], { filter: 'done' }), { type: ACTIONS.ADD, task: mk({ id: 'b' }), now: NOW });
    expect(s.filter).toBe('all');
  });
  it('UPDATE merges fields but keeps done/doneAt/createdAt/sample', () => {
    const base = mk({ id: 'a', done: true, doneAt: 9, createdAt: 5, sample: true });
    const s = tasksReducer(st([base]), {
      type: ACTIONS.UPDATE, id: 'a', now: NOW,
      fields: { title: 'new', done: false, doneAt: null, createdAt: 99, sample: false },
    });
    expect(s.tasks[0]).toMatchObject({ title: 'new', done: true, doneAt: 9, createdAt: 5, sample: true });
  });
  it('UPDATE with unknown id returns same state', () => {
    const s0 = st([mk({ id: 'a' })]);
    expect(tasksReducer(s0, { type: ACTIONS.UPDATE, id: 'zz', fields: {}, now: NOW })).toBe(s0);
  });
  it('TOGGLE sets and clears doneAt', () => {
    const s1 = tasksReducer(st([mk({ id: 'a' })]), { type: ACTIONS.TOGGLE, id: 'a', done: true, at: 42 });
    expect(s1.tasks[0]).toMatchObject({ done: true, doneAt: 42 });
    const s2 = tasksReducer(s1, { type: ACTIONS.TOGGLE, id: 'a', done: false, at: 43 });
    expect(s2.tasks[0]).toMatchObject({ done: false, doneAt: null });
  });
  it('REMOVE records undo info', () => {
    const s = tasksReducer(st([mk({ id: 'a' }), mk({ id: 'b', title: 'Bee' })]), { type: ACTIONS.REMOVE, id: 'b' });
    expect(s.tasks.map(t => t.id)).toEqual(['a']);
    expect(s.undo.items[0].index).toBe(1);
    expect(s.undo.message).toBe('Deleted "Bee"');
    expect(s.undo.active).toBe(true);
  });
  it('UNDO restores at original index', () => {
    const s0 = st([mk({ id: 'a' }), mk({ id: 'b' }), mk({ id: 'c' })]);
    const s1 = tasksReducer(s0, { type: ACTIONS.REMOVE, id: 'b' });
    const s2 = tasksReducer(s1, { type: ACTIONS.UNDO });
    expect(s2.tasks.map(t => t.id)).toEqual(['a', 'b', 'c']);
    expect(s2.undo.active).toBe(false);
  });
  it('CLEAR_SAMPLES removes only samples and can be undone', () => {
    const seed = seedTasks(new Date(2026, 5, 10));
    const tasks = [mk({ id: 'mine' }), ...seed];
    const s1 = tasksReducer(st(tasks), { type: ACTIONS.CLEAR_SAMPLES });
    expect(s1.tasks.map(t => t.id)).toEqual(['mine']);
    expect(s1.undo.message).toBe('Cleared 6 sample tasks');
    const s2 = tasksReducer(s1, { type: ACTIONS.UNDO });
    expect(s2.tasks.map(t => t.id)).toEqual(tasks.map(t => t.id));
    expect(s2.tasks).toHaveLength(tasks.length);
  });
  it('CLEAR_SAMPLES with none returns same state', () => {
    const s0 = st([mk({ id: 'a' })]);
    expect(tasksReducer(s0, { type: ACTIONS.CLEAR_SAMPLES })).toBe(s0);
  });
  it('DISMISS_UNDO ignores other ids', () => {
    const s1 = tasksReducer(st([mk({ id: 'a' })]), { type: ACTIONS.REMOVE, id: 'a' });
    expect(tasksReducer(s1, { type: ACTIONS.DISMISS_UNDO, id: 'other' })).toBe(s1);
    expect(tasksReducer(s1, { type: ACTIONS.DISMISS_UNDO, id: s1.undo.id }).undo.active).toBe(false);
  });
  it('SET_FILTER', () => {
    expect(tasksReducer(st([]), { type: ACTIONS.SET_FILTER, filter: 'missed' }).filter).toBe('missed');
  });
});
