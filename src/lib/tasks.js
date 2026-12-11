import { dayOffset, dueMs, dateLabel, formatRemaining } from './date.js';
import { DEFAULT_LANG, translator } from './i18n.js';

// 저장되는 값은 항상 이 영어 id다. 화면에 뿌릴 때만 t('category.<id>')로 번역한다.
// 번역된 문자열을 저장하면 normalizeTasks의 화이트리스트에 걸려 전부 'Personal'로 초기화된다.
export const CATEGORIES = ['Work', 'Personal', 'Study', 'Home'];
export const PRIORITIES = ['high', 'middle', 'low'];
export const PRIORITY_RANK = { high: 0, middle: 1, low: 2 };
// 라벨은 사전에만 있다. 여기 상수들은 id 목록일 뿐이다.
export const FILTERS = ['all', 'active', 'done', 'missed'];

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function isMissed(t, now = Date.now()) {
  if (t.done) return false;
  const due = dueMs(t);
  return due !== null && due < now;
}

export const bucket = (t, now = Date.now()) => (t.done ? 'done' : isMissed(t, now) ? 'missed' : 'active');

export function countBuckets(tasks, now = Date.now()) {
  const c = { all: tasks.length, active: 0, done: 0, missed: 0 };
  for (const t of tasks) c[bucket(t, now)] += 1;
  return c;
}

export const filterTasks = (tasks, filter, now = Date.now()) =>
  filter === 'all' ? tasks : tasks.filter(t => bucket(t, now) === filter);

export function sortTasks(tasks, now = Date.now()) {
  return tasks.slice().sort((a, b) => {
    const aMissed = isMissed(a, now);
    const bMissed = isMissed(b, now);
    return (
      (a.done - b.done) ||
      (a.done ? (b.doneAt || 0) - (a.doneAt || 0) : 0) ||
      (bMissed - aMissed) ||
      (PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]) ||
      ((dueMs(a) ?? Infinity) - (dueMs(b) ?? Infinity)) ||
      (b.createdAt - a.createdAt)
    );
  });
}

export function dueLabel(task, now = Date.now(), lang = DEFAULT_LANG) {
  const t = translator(lang);
  if (task.done) return { text: t('due.done'), overdue: false };
  const due = dueMs(task);
  if (due === null) return { text: t('due.none'), overdue: false };
  const label = dateLabel(task.date, task.time, lang);
  if (due < now) return { text: t('due.overdue', { label }), overdue: true };
  return { text: t('due.upcoming', { label, remaining: formatRemaining(due - now, lang) }), overdue: false };
}

export function neighborId(list, id) {
  const i = list.findIndex(t => t.id === id);
  if (i === -1) return null;
  const n = list[i + 1] ?? list[i - 1];
  return n ? n.id : null;
}

export const createTask = (fields, now = Date.now()) => ({
  id: uid(),
  title: fields.title,
  detail: fields.detail ?? '',
  date: fields.date ?? '',
  time: fields.time ?? '',
  category: fields.category ?? 'Personal',
  priority: fields.priority ?? 'middle',
  done: false,
  doneAt: null,
  createdAt: now,
  sample: false,
});

export function seedTasks(base = new Date(), lang = DEFAULT_LANG) {
  const now = base.getTime();
  const t = translator(lang);
  const rows = [
    { key: 'report', category: 'Work', priority: 'high', date: dayOffset(1, base), time: '10:00', detail: true },
    { key: 'bill', category: 'Home', priority: 'middle', date: dayOffset(-1, base), time: '21:00', detail: true },
    { key: 'book', category: 'Study', priority: 'low', date: dayOffset(3, base), time: '20:00', detail: false },
    { key: 'mom', category: 'Personal', priority: 'middle', date: dayOffset(0, base), time: '23:30', detail: false },
    { key: 'run', category: 'Personal', priority: 'low', date: dayOffset(0, base), time: '07:00', detail: false, done: true },
    { key: 'grocery', category: 'Home', priority: 'high', date: '', time: '', detail: true },
  ];
  return rows.map((r, i) => ({
    id: uid(),
    title: t(`seed.${r.key}.title`),
    detail: r.detail ? t(`seed.${r.key}.detail`) : '',
    date: r.date,
    time: r.time,
    category: r.category,
    priority: r.priority,
    done: !!r.done,
    doneAt: r.done ? now : null,
    createdAt: now - i,
    sample: true,
  }));
}

export function migrateV1(old, now = Date.now()) {
  if (!Array.isArray(old)) return [];
  return old
    .filter(o => o && typeof o.text === 'string' && o.text.trim())
    .map((o, i) => ({
      id: uid(),
      title: o.text.trim().slice(0, 80),
      detail: '',
      date: '',
      time: '',
      category: 'Personal',
      priority: 'middle',
      done: !!o.done,
      doneAt: o.done ? now : null,
      createdAt: now - i,
      sample: false,
    }));
}

export function normalizeTasks(raw) {
  const seen = new Set();
  return raw
    .filter(x => x && typeof x.title === 'string')
    .map(x => {
      let id = String(x.id || uid());
      while (seen.has(id)) id = uid();
      seen.add(id);
      return {
        id,
        title: x.title.trim().slice(0, 80),
        detail: String(x.detail || '').slice(0, 200),
        date: /^\d{4}-\d{2}-\d{2}$/.test(String(x.date || '')) ? String(x.date) : '',
        time: /^\d{2}:\d{2}$/.test(String(x.time || '')) ? String(x.time) : '',
        category: CATEGORIES.includes(x.category) ? x.category : 'Personal',
        priority: Object.prototype.hasOwnProperty.call(PRIORITY_RANK, x.priority) ? x.priority : 'middle',
        done: !!x.done,
        doneAt: typeof x.doneAt === 'number' ? x.doneAt : null,
        createdAt: +x.createdAt || 0,
        sample: !!x.sample,
      };
    })
    .filter(t => t.title);
}
