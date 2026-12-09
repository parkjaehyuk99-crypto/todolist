import { dayOffset, dueMs, dateLabel, formatRemaining } from './date.js';

export const CATEGORIES = ['Work', 'Personal', 'Study', 'Home'];
export const PRIORITIES = ['high', 'middle', 'low'];
export const PRIORITY_RANK = { high: 0, middle: 1, low: 2 };
export const PRIORITY_LABEL = { high: 'HIGH', middle: 'MIDDLE', low: 'LOW' };
export const PRIORITY_TEXT = { high: 'High', middle: 'Middle', low: 'Low' };
export const FILTERS = [
  { id: 'all', label: 'ALL' },
  { id: 'active', label: 'ACTIVE' },
  { id: 'done', label: 'DONE' },
  { id: 'missed', label: 'MISSED' },
];
export const EMPTY_MESSAGES = {
  all: 'All clear. Enjoy your free time!',
  active: 'Nothing active right now. Add something above!',
  done: "Nothing checked off yet. You've got this!",
  missed: 'No missed deadlines. Nice timing!',
};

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

export function dueLabel(t, now = Date.now()) {
  if (t.done) return { text: 'Done', overdue: false };
  const due = dueMs(t);
  if (due === null) return { text: 'No deadline', overdue: false };
  const label = dateLabel(t.date, t.time);
  if (due < now) return { text: `Overdue · ${label}`, overdue: true };
  return { text: `${label} · ${formatRemaining(due - now)}`, overdue: false };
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

export function seedTasks(base = new Date()) {
  const now = base.getTime();
  const rows = [
    { title: 'Submit quarterly report', category: 'Work', priority: 'high', date: dayOffset(1, base), time: '10:00', detail: 'Final numbers from the finance sheet' },
    { title: 'Pay electricity bill', category: 'Home', priority: 'middle', date: dayOffset(-1, base), time: '21:00', detail: 'Due date was yesterday' },
    { title: 'Read chapter 4 of Clean Code', category: 'Study', priority: 'low', date: dayOffset(3, base), time: '20:00', detail: '' },
    { title: 'Call mom', category: 'Personal', priority: 'middle', date: dayOffset(0, base), time: '23:30', detail: '' },
    { title: 'Morning run 5km', category: 'Personal', priority: 'low', date: dayOffset(0, base), time: '07:00', detail: '', done: true },
    { title: 'Grocery shopping', category: 'Home', priority: 'high', date: '', time: '', detail: 'Milk, eggs, coffee beans' },
  ];
  return rows.map((r, i) => ({
    id: uid(),
    title: r.title,
    detail: r.detail,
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
