import { migrateV1, normalizeTasks, seedTasks } from './tasks.js';

export const KEYS = { tasks: 'todo-v2.tasks', theme: 'todo-v2.theme', legacy: 'todos' };

export function safeGet(k) {
  try {
    return globalThis.localStorage?.getItem(k) ?? null;
  } catch {
    return null;
  }
}

export function safeSet(k, v) {
  try {
    globalThis.localStorage?.setItem(k, v);
  } catch {
    /* storage unavailable: memory only */
  }
}

export function loadTasks(read = safeGet, base = new Date()) {
  try {
    const raw = read(KEYS.tasks);
    if (raw == null) {
      try {
        const old = JSON.parse(read(KEYS.legacy));
        if (Array.isArray(old) && old.length) return migrateV1(old, base.getTime());
      } catch {
        /* ignore broken legacy data */
      }
      return seedTasks(base);
    }
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? normalizeTasks(arr) : seedTasks(base);
  } catch {
    return seedTasks(base);
  }
}

export const saveTasks = (tasks, write = safeSet) => write(KEYS.tasks, JSON.stringify(tasks));

export function loadTheme(read = safeGet) {
  let v = null;
  try {
    v = read(KEYS.theme);
  } catch {
    v = null;
  }
  return v === 'light' || v === 'dark' ? v : null;
}

export const saveTheme = (t, write = safeSet) => write(KEYS.theme, t);
