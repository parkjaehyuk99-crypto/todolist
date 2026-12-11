import { useEffect, useMemo, useReducer } from 'react';
import { ACTIONS, initTasksState, tasksReducer } from '../lib/tasksReducer.js';
import { saveTasks } from '../lib/storage.js';
import { countBuckets, filterTasks, sortTasks } from '../lib/tasks.js';

export function useTasks(now, lang) {
  const [state, dispatch] = useReducer(tasksReducer, undefined, () => initTasksState(undefined, lang));
  const { tasks, filter, undo } = state;

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const visible = useMemo(() => sortTasks(filterTasks(tasks, filter, now), now), [tasks, filter, now]);
  const counts = useMemo(() => countBuckets(tasks, now), [tasks, now]);
  const hasTasks = tasks.length > 0;
  const hasSamples = useMemo(() => tasks.some(t => t.sample), [tasks]);

  const actions = useMemo(
    () => ({
      add: task => dispatch({ type: ACTIONS.ADD, task, now: Date.now() }),
      update: (id, fields) => dispatch({ type: ACTIONS.UPDATE, id, fields, now: Date.now() }),
      toggle: (id, done) => dispatch({ type: ACTIONS.TOGGLE, id, done, at: Date.now() }),
      // undo 메시지는 리듀서가 만든다. 그래서 현재 언어를 action에 실어 보낸다.
      remove: id => dispatch({ type: ACTIONS.REMOVE, id, lang }),
      clearSamples: () => dispatch({ type: ACTIONS.CLEAR_SAMPLES, lang }),
      undo: () => dispatch({ type: ACTIONS.UNDO }),
      dismissUndo: id => dispatch({ type: ACTIONS.DISMISS_UNDO, id }),
      setFilter: f => dispatch({ type: ACTIONS.SET_FILTER, filter: f }),
    }),
    [lang],
  );

  return { tasks, filter, undo: undo, visible, counts, hasTasks, hasSamples, ...actions };
}
