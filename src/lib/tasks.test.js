import { describe, it, expect } from 'vitest';
import {
  isMissed, bucket, countBuckets, filterTasks, sortTasks, dueLabel, neighborId,
  createTask, seedTasks, migrateV1, normalizeTasks,
} from './tasks.js';
import { dayOffset } from './date.js';

const NOW = new Date(2026, 5, 10, 12, 0).getTime();
const mk = (o = {}) => ({
  id: 'x', title: 't', detail: '', date: '', time: '', category: 'Personal', priority: 'middle',
  done: false, doneAt: null, createdAt: 0, sample: false, ...o,
});

describe('isMissed / bucket', () => {
  it('past due and not done is missed', () => {
    expect(isMissed(mk({ date: '2026-06-09', time: '10:00' }), NOW)).toBe(true);
  });
  it('done is never missed', () => {
    expect(isMissed(mk({ date: '2026-06-09', time: '10:00', done: true }), NOW)).toBe(false);
  });
  it('no deadline is not missed', () => {
    expect(isMissed(mk(), NOW)).toBe(false);
  });
  it('future is not missed', () => {
    expect(isMissed(mk({ date: '2026-06-11', time: '10:00' }), NOW)).toBe(false);
  });
  it('date only is due at 23:59 that day', () => {
    expect(isMissed(mk({ date: '2026-06-10' }), NOW)).toBe(false);
  });
  it('bucket', () => {
    expect(bucket(mk({ done: true }), NOW)).toBe('done');
    expect(bucket(mk({ date: '2026-06-09' }), NOW)).toBe('missed');
    expect(bucket(mk(), NOW)).toBe('active');
  });
});

describe('count / filter', () => {
  const list = [mk({ id: 'a' }), mk({ id: 'b', done: true }), mk({ id: 'c', date: '2026-06-01' })];
  it('countBuckets sums to all', () => {
    const c = countBuckets(list, NOW);
    expect(c).toEqual({ all: 3, active: 1, done: 1, missed: 1 });
    expect(c.active + c.done + c.missed).toBe(c.all);
  });
  it('filterTasks', () => {
    expect(filterTasks(list, 'all', NOW)).toHaveLength(3);
    expect(filterTasks(list, 'done', NOW).map(t => t.id)).toEqual(['b']);
    expect(filterTasks(list, 'missed', NOW).map(t => t.id)).toEqual(['c']);
    expect(filterTasks(list, 'active', NOW).map(t => t.id)).toEqual(['a']);
  });
});

describe('sortTasks', () => {
  it('unfinished first, missed first among them', () => {
    const list = [
      mk({ id: 'done', done: true, doneAt: 1 }),
      mk({ id: 'active', priority: 'high' }),
      mk({ id: 'missed', priority: 'low', date: '2026-06-01' }),
    ];
    expect(sortTasks(list, NOW).map(t => t.id)).toEqual(['missed', 'active', 'done']);
  });
  it('priority, then due, then no-deadline last, then createdAt desc', () => {
    const list = [
      mk({ id: 'low', priority: 'low' }),
      mk({ id: 'mid-late', date: '2026-07-02' }),
      mk({ id: 'mid-early', date: '2026-07-01' }),
      mk({ id: 'mid-none-old', createdAt: 1 }),
      mk({ id: 'mid-none-new', createdAt: 2 }),
      mk({ id: 'high', priority: 'high' }),
    ];
    expect(sortTasks(list, NOW).map(t => t.id)).toEqual([
      'high', 'mid-early', 'mid-late', 'mid-none-new', 'mid-none-old', 'low',
    ]);
  });
  it('done sorted by doneAt desc', () => {
    const list = [mk({ id: 'a', done: true, doneAt: 1 }), mk({ id: 'b', done: true, doneAt: 5 })];
    expect(sortTasks(list, NOW).map(t => t.id)).toEqual(['b', 'a']);
  });
  it('does not mutate input', () => {
    const list = [mk({ id: 'a', priority: 'low' }), mk({ id: 'b', priority: 'high' })];
    sortTasks(list, NOW);
    expect(list.map(t => t.id)).toEqual(['a', 'b']);
  });
});

describe('dueLabel', () => {
  it('Done', () => expect(dueLabel(mk({ done: true }), NOW).text).toBe('Done'));
  it('No deadline', () => expect(dueLabel(mk(), NOW).text).toBe('No deadline'));
  it('Overdue', () => {
    const now = new Date(2026, 11, 8, 9, 0).getTime();
    expect(dueLabel(mk({ date: '2026-12-07', time: '21:00' }), now)).toEqual({ text: 'Overdue · Dec 7, 21:00', overdue: true });
  });
  it('Upcoming', () => {
    const now = new Date(2026, 11, 6, 10, 0).getTime();
    expect(dueLabel(mk({ date: '2026-12-09', time: '10:00' }), now).text).toBe('Dec 9, 10:00 · in 3d');
  });
});

describe('neighborId', () => {
  const l = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  it('middle gives next', () => expect(neighborId(l, 'b')).toBe('c'));
  it('last gives previous', () => expect(neighborId(l, 'c')).toBe('b'));
  it('single gives null', () => expect(neighborId([{ id: 'a' }], 'a')).toBeNull());
});

describe('createTask', () => {
  it('sets default flags', () => {
    const t = createTask({ title: 'a', detail: '', date: '', time: '', category: 'Work', priority: 'high' }, 123);
    expect(t).toMatchObject({ done: false, doneAt: null, sample: false, createdAt: 123, title: 'a' });
    expect(typeof t.id).toBe('string');
  });
});

describe('seedTasks', () => {
  const base = new Date(2026, 0, 1, 0, 30);
  const seed = seedTasks(base);
  it('six sample tasks, one done, unique ids', () => {
    expect(seed).toHaveLength(6);
    expect(seed.every(t => t.sample)).toBe(true);
    expect(seed.filter(t => t.done)).toHaveLength(1);
    expect(new Set(seed.map(t => t.id)).size).toBe(6);
  });
  it('missed example uses yesterday (local)', () => {
    const t = seed.find(x => x.title === 'Pay electricity bill');
    expect(t.date).toBe(dayOffset(-1, base));
    expect(isMissed(t, base.getTime())).toBe(true);
  });
  it('grocery has no date', () => {
    expect(seed.find(x => x.title === 'Grocery shopping').date).toBe('');
  });
  it('dates are local', () => {
    expect(seed[0].date).toBe('2026-01-02');
    expect(seed.find(x => x.title === 'Call mom').date).toBe('2026-01-01');
  });
});

describe('migrateV1', () => {
  it('keeps valid text entries', () => {
    const r = migrateV1([{ id: 1, text: ' a ', done: true }, { text: '' }, { text: 5 }, null], 1000);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ title: 'a', done: true, doneAt: 1000, category: 'Personal', priority: 'middle' });
  });
  it('truncates to 80', () => {
    expect(migrateV1([{ text: 'x'.repeat(81) }], 1)[0].title).toHaveLength(80);
  });
  it('non-array gives []', () => {
    expect(migrateV1({}, 1)).toEqual([]);
  });
});

describe('normalizeTasks', () => {
  it('fixes category and priority', () => {
    const [t] = normalizeTasks([{ title: 'a', category: 'Nope', priority: 'urgent' }]);
    expect(t.category).toBe('Personal');
    expect(t.priority).toBe('middle');
  });
  it('rejects malformed date/time', () => {
    const [t] = normalizeTasks([{ title: 'a', date: '2026/1/1', time: '9:00' }]);
    expect(t.date).toBe('');
    expect(t.time).toBe('');
  });
  it('drops blank or non-string titles', () => {
    expect(normalizeTasks([{ title: '   ' }, { title: 5 }, null])).toEqual([]);
  });
  it('reassigns duplicate ids', () => {
    const r = normalizeTasks([{ id: 'a', title: 'x' }, { id: 'a', title: 'y' }]);
    expect(r[0].id).not.toBe(r[1].id);
  });
  it('non-number doneAt becomes null', () => {
    expect(normalizeTasks([{ title: 'a', doneAt: 'yes' }])[0].doneAt).toBeNull();
  });
  it('prototype key priority falls back to middle', () => {
    expect(normalizeTasks([{ title: 'a', priority: 'toString' }])[0].priority).toBe('middle');
  });
});
