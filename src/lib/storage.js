import { migrateV1, normalizeTasks, seedTasks } from './tasks.js';
import { DEFAULT_LANG, normalizeLang } from './i18n.js';

export const KEYS = { tasks: 'todo-v2.tasks', theme: 'todo-v2.theme', lang: 'todo-v2.lang', legacy: 'todos' };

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
    /* 저장소를 못 쓰는 상황: 메모리에만 유지한다 */
  }
}

export function loadTasks(read = safeGet, base = new Date(), lang = DEFAULT_LANG) {
  try {
    const raw = read(KEYS.tasks);
    if (raw == null) {
      try {
        const old = JSON.parse(read(KEYS.legacy));
        if (Array.isArray(old) && old.length) return migrateV1(old, base.getTime());
      } catch {
        /* 깨진 구버전 데이터는 무시한다 */
      }
      return seedTasks(base, lang);
    }
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? normalizeTasks(arr) : seedTasks(base, lang);
  } catch {
    return seedTasks(base, lang);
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

export function loadLang(read = safeGet) {
  let v = null;
  try {
    v = read(KEYS.lang);
  } catch {
    v = null;
  }
  return normalizeLang(v);
}

export const saveLang = (l, write = safeSet) => write(KEYS.lang, l);
