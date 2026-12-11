import { bucket, uid } from './tasks.js';
import { loadTasks } from './storage.js';
import { DEFAULT_LANG, translator } from './i18n.js';

export const ACTIONS = {
  ADD: 'ADD',
  UPDATE: 'UPDATE',
  TOGGLE: 'TOGGLE',
  REMOVE: 'REMOVE',
  CLEAR_SAMPLES: 'CLEAR_SAMPLES',
  UNDO: 'UNDO',
  DISMISS_UNDO: 'DISMISS_UNDO',
  SET_FILTER: 'SET_FILTER',
};

export const initTasksState = (load = loadTasks, lang = DEFAULT_LANG) => ({
  tasks: load(undefined, undefined, lang),
  filter: 'all',
  undo: null,
});

const nextFilter = (filter, task, now) => (filter !== 'all' && bucket(task, now) !== filter ? 'all' : filter);

export function tasksReducer(state, action) {
  switch (action.type) {
    case ACTIONS.ADD: {
      const { task, now } = action;
      return { ...state, tasks: [task, ...state.tasks], filter: nextFilter(state.filter, task, now) };
    }
    case ACTIONS.UPDATE: {
      const { id, fields, now } = action;
      const i = state.tasks.findIndex(t => t.id === id);
      if (i === -1) return state;
      const old = state.tasks[i];
      const next = { ...old, ...fields, id: old.id, done: old.done, doneAt: old.doneAt, createdAt: old.createdAt, sample: old.sample };
      const tasks = state.tasks.slice();
      tasks[i] = next;
      return { ...state, tasks, filter: nextFilter(state.filter, next, now) };
    }
    case ACTIONS.TOGGLE: {
      const { id, done, at } = action;
      return {
        ...state,
        tasks: state.tasks.map(t => (t.id === id ? { ...t, done: !!done, doneAt: done ? at : null } : t)),
      };
    }
    case ACTIONS.REMOVE: {
      const index = state.tasks.findIndex(t => t.id === action.id);
      if (index === -1) return state;
      const task = state.tasks[index];
      return {
        ...state,
        tasks: state.tasks.filter((_, i) => i !== index),
        // 언어는 action에 실려 온다. 리듀서는 여전히 순수하고, lang이 없으면 영어다.
        undo: {
          id: uid(),
          message: translator(action.lang ?? DEFAULT_LANG)('undo.deleted', { title: task.title }),
          items: [{ task, index }],
          active: true,
        },
      };
    }
    case ACTIONS.CLEAR_SAMPLES: {
      const items = [];
      state.tasks.forEach((task, index) => {
        if (task.sample) items.push({ task, index });
      });
      if (!items.length) return state;
      return {
        ...state,
        tasks: state.tasks.filter(t => !t.sample),
        undo: {
          id: uid(),
          message: translator(action.lang ?? DEFAULT_LANG)('undo.cleared', { count: items.length }),
          items,
          active: true,
        },
      };
    }
    case ACTIONS.UNDO: {
      if (!state.undo || !state.undo.active) return state;
      const tasks = state.tasks.slice();
      [...state.undo.items]
        .sort((a, b) => a.index - b.index)
        .forEach(({ task, index }) => tasks.splice(Math.min(index, tasks.length), 0, task));
      return { ...state, tasks, undo: { ...state.undo, items: [], active: false } };
    }
    case ACTIONS.DISMISS_UNDO:
      if (state.undo?.id !== action.id) return state;
      return { ...state, undo: { ...state.undo, active: false } };
    case ACTIONS.SET_FILTER:
      return { ...state, filter: action.filter };
    default:
      return state;
  }
}
