import { todayYmd, dateLabel } from './date.js';
import { DEFAULT_LANG, translator } from './i18n.js';

// 라벨은 사전에 있다(t('step.<id>')). 여기는 순서가 있는 id 목록일 뿐이다.
export const OPTIONAL_STEPS = ['details', 'deadline', 'meta'];
export const EMPTY_VALUES = { title: '', detail: '', date: '', time: '', category: 'Personal', priority: 'middle' };
export const initialComposer = { values: EMPTY_VALUES, selected: [], stepIndex: 0, editingId: null, error: '' };
// 값이 곧 메시지 키다. 화면에 뿌릴 때 Composer가 t(error)로 번역한다.
export const TITLE_ERROR = 'composer.error.title';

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

export const getFlow = selected => ['title', ...OPTIONAL_STEPS.filter(id => selected.includes(id))];
export const currentStep = state => getFlow(state.selected)[state.stepIndex];
export const isLastStep = state => state.stepIndex === getFlow(state.selected).length - 1;

export function primaryLabel(state, lang = DEFAULT_LANG) {
  const t = translator(lang);
  if (state.stepIndex === 0 && state.selected.length === 0) return t(state.editingId ? 'composer.primary.save' : 'composer.primary.add');
  if (!isLastStep(state)) return t('composer.primary.next');
  return t(state.editingId ? 'composer.primary.save' : 'composer.primary.listUp');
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

export function draftMeta(state, base = new Date(), lang = DEFAULT_LANG) {
  const t = translator(lang);
  const v = effectiveValues(state, base);
  return [t(`category.${v.category}`), t(`priority.${v.priority}.badge`), dateLabel(v.date, v.time, lang)]
    .filter(Boolean)
    .join(' · ');
}

export function stepSummary(id, values, lang = DEFAULT_LANG) {
  const t = translator(lang);
  switch (id) {
    case 'title': {
      const text = values.title.trim();
      return text ? { text, empty: false } : { text: t('summary.title.empty'), empty: true };
    }
    case 'details': {
      const text = values.detail.trim();
      return text ? { text, empty: false } : { text: t('summary.details.empty'), empty: true };
    }
    case 'deadline': {
      const text = dateLabel(values.date || (values.time ? todayYmd() : ''), values.time, lang);
      return text ? { text, empty: false } : { text: t('summary.deadline.empty'), empty: true };
    }
    default:
      return { text: `${t(`category.${values.category}`)} · ${t(`priority.${values.priority}.badge`)}`, empty: false };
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
      const selected = OPTIONAL_STEPS.filter(id => toggled.includes(id));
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
