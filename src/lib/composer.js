import { todayYmd, dateLabel } from './date.js';
import { PRIORITY_LABEL } from './tasks.js';

export const OPTIONAL_STEPS = [
  { id: 'details', label: 'Details' },
  { id: 'deadline', label: 'Deadline' },
  { id: 'meta', label: 'Category & Priority' },
];
export const STEP_LABELS = { title: 'Title', details: 'Details', deadline: 'Deadline', meta: 'Category & Priority' };
export const EMPTY_VALUES = { title: '', detail: '', date: '', time: '', category: 'Personal', priority: 'middle' };
export const initialComposer = { values: EMPTY_VALUES, selected: [], stepIndex: 0, editingId: null, error: '' };
export const TITLE_ERROR = 'Give it a title first.';

export const COMPOSER_ACTIONS = {
  SET_FIELD: 'SET_FIELD',
  TOGGLE_STEP: 'TOGGLE_STEP',
  GO_TO: 'GO_TO',
  NEXT: 'NEXT',
  BACK: 'BACK',
  START_EDIT: 'START_EDIT',
  SET_ERROR: 'SET_ERROR',
  RESET: 'RESET',
};

export const getFlow = selected => ['title', ...OPTIONAL_STEPS.map(s => s.id).filter(id => selected.includes(id))];
export const currentStep = state => getFlow(state.selected)[state.stepIndex];
export const isLastStep = state => state.stepIndex === getFlow(state.selected).length - 1;

export function primaryLabel(state) {
  if (state.stepIndex === 0 && state.selected.length === 0) return state.editingId ? 'SAVE!' : 'ADD!';
  if (!isLastStep(state)) return 'NEXT!';
  return state.editingId ? 'SAVE!' : 'LIST UP!';
}

export function stepsWithValues(task) {
  return [
    (task.detail && 'details'),
    ((task.date || task.time) && 'deadline'),
    ((task.category !== 'Personal' || task.priority !== 'middle') && 'meta'),
  ].filter(Boolean);
}

export function effectiveValues(state, base = new Date()) {
  const v = state.values;
  const sel = state.selected;
  const out = {
    title: v.title.trim(),
    detail: sel.includes('details') ? v.detail.trim() : EMPTY_VALUES.detail,
    date: sel.includes('deadline') ? v.date.trim() : EMPTY_VALUES.date,
    time: sel.includes('deadline') ? v.time.trim() : EMPTY_VALUES.time,
    category: sel.includes('meta') ? v.category : EMPTY_VALUES.category,
    priority: sel.includes('meta') ? v.priority : EMPTY_VALUES.priority,
  };
  if (out.time && !out.date) out.date = todayYmd(base);
  return out;
}

export function buildTaskFields(state, base = new Date()) {
  if (!state.values.title.trim()) return null;
  return effectiveValues(state, base);
}

export function draftMeta(state, base = new Date()) {
  const v = effectiveValues(state, base);
  return [v.category, PRIORITY_LABEL[v.priority], dateLabel(v.date, v.time)].filter(Boolean).join(' · ');
}

export function stepSummary(id, values) {
  switch (id) {
    case 'title': {
      const t = values.title.trim();
      return t ? { text: t, empty: false } : { text: 'No title yet', empty: true };
    }
    case 'details': {
      const t = values.detail.trim();
      return t ? { text: t, empty: false } : { text: 'No details', empty: true };
    }
    case 'deadline': {
      const t = dateLabel(values.date || (values.time ? todayYmd() : ''), values.time);
      return t ? { text: t, empty: false } : { text: 'No deadline', empty: true };
    }
    default:
      return { text: `${values.category} · ${PRIORITY_LABEL[values.priority]}`, empty: false };
  }
}

function goTo(state, index) {
  const max = getFlow(state.selected).length - 1;
  const i = Math.min(Math.max(index, 0), max);
  if (i > 0 && !state.values.title.trim()) return { ...state, stepIndex: 0, error: TITLE_ERROR };
  return { ...state, stepIndex: i, error: '' };
}

export function composerReducer(state, action) {
  switch (action.type) {
    case COMPOSER_ACTIONS.SET_FIELD: {
      const values = { ...state.values, [action.name]: action.value };
      const clear = action.name === 'title' && action.value.trim();
      return { ...state, values, error: clear ? '' : state.error };
    }
    case COMPOSER_ACTIONS.TOGGLE_STEP: {
      const has = state.selected.includes(action.id);
      const toggled = has ? state.selected.filter(s => s !== action.id) : [...state.selected, action.id];
      const selected = OPTIONAL_STEPS.map(s => s.id).filter(id => toggled.includes(id));
      const max = getFlow(selected).length - 1;
      return { ...state, selected, stepIndex: Math.min(state.stepIndex, max) };
    }
    case COMPOSER_ACTIONS.GO_TO:
      return goTo(state, action.index);
    case COMPOSER_ACTIONS.NEXT:
      return goTo(state, state.stepIndex + 1);
    case COMPOSER_ACTIONS.BACK:
      return goTo(state, state.stepIndex - 1);
    case COMPOSER_ACTIONS.START_EDIT: {
      const t = action.task;
      return {
        values: { title: t.title, detail: t.detail, date: t.date, time: t.time, category: t.category, priority: t.priority },
        selected: stepsWithValues(t),
        stepIndex: 0,
        editingId: t.id,
        error: '',
      };
    }
    case COMPOSER_ACTIONS.SET_ERROR:
      return { ...state, stepIndex: 0, error: action.message };
    case COMPOSER_ACTIONS.RESET:
      return initialComposer;
    default:
      return state;
  }
}
