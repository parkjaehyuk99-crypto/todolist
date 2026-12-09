import { useEffect, useMemo, useReducer } from 'react';
import { ACTIONS, initTasksState, tasksReducer } from '../lib/tasksReducer.js';
import { saveTasks } from '../lib/storage.js';
import { countBuckets, filterTasks, sortTasks } from '../lib/tasks.js';

export function useTasks(now) {
  const [state, dispatch] = useReducer(tasksReducer, undefined, () => initTasksState());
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
      remove: id => dispatch({ type: ACTIONS.REMOVE, id }),
      clearSamples: () => dispatch({ type: ACTIONS.CLEAR_SAMPLES }),
      undo: () => dispatch({ type: ACTIONS.UNDO }),
      dismissUndo: id => dispatch({ type: ACTIONS.DISMISS_UNDO, id }),
      setFilter: f => dispatch({ type: ACTIONS.SET_FILTER, filter: f }),
    }),
    [],
  );

  return { tasks, filter, undo: undo, visible, counts, hasTasks, hasSamples, ...actions };
}
