import { useEffect, useReducer, useRef, useState } from 'react';
import {
  COMPOSER_ACTIONS as A, buildTaskFields, composerReducer, currentStep as getCurrentStep,
  getFlow, initialComposer, isLastStep, primaryLabel as getPrimaryLabel, TITLE_ERROR,
} from '../lib/composer.js';

export function useComposer() {
  const [state, dispatch] = useReducer(composerReducer, initialComposer);
  const refs = {
    title: useRef(null),
    details: useRef(null),
    deadline: useRef(null),
    meta: useRef(null),
  };
  const [focusReq, setFocusReq] = useState(null);

  useEffect(() => {
    if (!focusReq) return;
    refs[focusReq.step]?.current?.focus();
    setFocusReq(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusReq]);

  const run = (action, { focus = true } = {}) => {
    const next = composerReducer(state, action);
    dispatch(action);
    if (focus) setFocusReq({ step: getFlow(next.selected)[next.stepIndex] });
    return next;
  };

  const flow = getFlow(state.selected);
  const currentStep = getCurrentStep(state);
  const isLast = isLastStep(state);

  return {
    state,
    flow,
    currentStep,
    isLast,
    primaryLabel: getPrimaryLabel(state),
    refs,
    setField: (name, value) => dispatch({ type: A.SET_FIELD, name, value }),
    toggleStep: id => dispatch({ type: A.TOGGLE_STEP, id }),
    goTo: index => run({ type: A.GO_TO, index }),
    next: () => run({ type: A.NEXT }),
    back: () => run({ type: A.BACK }),
    startEdit: task => run({ type: A.START_EDIT, task }),
    reset: ({ focus = false } = {}) => run({ type: A.RESET }, { focus }),
    focusCurrent: () => setFocusReq({ step: currentStep }),
    submit: () => {
      if (!state.values.title.trim()) {
        run({ type: A.SET_ERROR, message: TITLE_ERROR });
        return null;
      }
      if (!isLast) {
        run({ type: A.NEXT });
        return null;
      }
      return { fields: buildTaskFields(state, new Date()), editingId: state.editingId };
    },
  };
}
