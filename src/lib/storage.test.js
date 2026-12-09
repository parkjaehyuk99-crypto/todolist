import { describe, it, expect } from 'vitest';
import { KEYS, safeGet, safeSet, loadTasks, loadTheme } from './storage.js';

const reader = map => k => map[k] ?? null;

describe('loadTasks', () => {
  it('seeds when nothing is stored', () => {
    expect(loadTasks(reader({}))).toHaveLength(6);
  });
  it('migrates legacy todos', () => {
    const r = loadTasks(reader({ todos: '[{"id":1,"text":"x","done":false}]' }));
    expect(r).toHaveLength(1);
    expect(r[0].title).toBe('x');
  });
  it('empty legacy array seeds', () => {
    expect(loadTasks(reader({ todos: '[]' }))).toHaveLength(6);
  });
  it('stored [] stays empty', () => {
    expect(loadTasks(reader({ [KEYS.tasks]: '[]' }))).toEqual([]);
  });
  it('garbage or non-array seeds', () => {
    expect(loadTasks(reader({ [KEYS.tasks]: 'garbage' }))).toHaveLength(6);
    expect(loadTasks(reader({ [KEYS.tasks]: '{}' }))).toHaveLength(6);
  });
  it('throwing reader seeds', () => {
    expect(loadTasks(() => { throw new Error('denied'); })).toHaveLength(6);
  });
});

describe('safe storage in node', () => {
  it('safeGet returns null, safeSet does not throw', () => {
    expect(safeGet('x')).toBeNull();
    expect(() => safeSet('x', '1')).not.toThrow();
  });
});

describe('loadTheme', () => {
  it('accepts light/dark only', () => {
    expect(loadTheme(() => 'dark')).toBe('dark');
    expect(loadTheme(() => 'blue')).toBeNull();
  });
});

describe('KEYS', () => {
  it('has the v2 keys', () => {
    expect(KEYS.tasks).toBe('todo-v2.tasks');
    expect(KEYS.theme).toBe('todo-v2.theme');
    expect(KEYS.legacy).toBe('todos');
  });
});
