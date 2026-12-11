import { useEffect, useRef, useState } from 'react';
import { cx } from '../../lib/cx.js';
import { dueLabel, isMissed } from '../../lib/tasks.js';
import { LEAVE_MS, prefersReducedMotion } from '../../lib/motion.js';
import PriorityBadge from '../PriorityBadge/PriorityBadge.jsx';
import { CheckIcon, PencilIcon, TrashIcon } from '../Icons/Icons.jsx';
import './TaskCard.css';

export default function TaskCard({ task, now, editing, focusRequest, onToggle, onEdit, onDelete }) {
  const [leaving, setLeaving] = useState(false);
  const checkboxRef = useRef(null);
  const editRef = useRef(null);
  const deleteRef = useRef(null);
  const doneRef = useRef(false);
  const timerRef = useRef(null);
  const onDeleteRef = useRef(onDelete);

  const done = task.done;
  const missed = isMissed(task, now);
  const due = dueLabel(task, now);
  const overdue = due.overdue;

  useEffect(() => {
    if (!focusRequest) return;
    const el = { checkbox: checkboxRef, edit: editRef }[focusRequest.part]?.current;
    if (!el) return;
    // preventScroll keeps the page still; the edit button may sit outside the swipe
    // pane though, so scroll it back into view explicitly or the focus ring is invisible.
    el.focus({ preventScroll: true });
    if (focusRequest.part === 'edit') {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }, [focusRequest]);

  // Always call the latest onDelete: the timeout/unmount path outlives the render that created it.
  useEffect(() => {
    onDeleteRef.current = onDelete;
  });

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    clearTimeout(timerRef.current);
    onDeleteRef.current(task.id);
  };

  // Unmounting mid-leave (e.g. a filter change) must still commit the delete, not silently cancel it.
  // timerRef is set only while a leave animation is running, so StrictMode's mount probe does not trigger it.
  useEffect(
    () => () => {
      if (timerRef.current !== null) finish();
      clearTimeout(timerRef.current);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const startDelete = () => {
    if (leaving) return;
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    setLeaving(true);
    timerRef.current = setTimeout(finish, LEAVE_MS + 100);
  };

  const handleAnimationEnd = e => {
    if (e.target === e.currentTarget && e.animationName === 'task-card-leave') finish();
  };

  return (
    <li
      className={cx('task-card', done && 'task-card--done', missed && 'task-card--missed', editing && 'task-card--editing', leaving && 'task-card--leaving')}
      onAnimationEnd={handleAnimationEnd}
    >
      {/* Mobile scrolls this pane sideways to reveal the actions; wider screens lay it out as a row. */}
      <div className="task-card__pane">
        <div className="task-card__main">
          <label className="task-card__check">
            <input
              ref={checkboxRef}
              type="checkbox"
              className="task-card__checkbox"
              checked={task.done}
              aria-label={`Mark "${task.title}" as ${task.done ? 'not done' : 'done'}`}
              onChange={e => {
                if (!leaving) onToggle(task.id, e.target.checked);
              }}
            />
            <span className="task-card__box" aria-hidden="true">
              <CheckIcon className="task-card__box-icon" />
            </span>
          </label>
          <div className="task-card__body">
            <div className="task-card__head">
              <h3 className="task-card__title">{task.title}</h3>
              <PriorityBadge priority={task.priority} />
            </div>
            <p className="task-card__meta">
              <span className="task-card__category">{task.category}</span>
              <span className="task-card__separator" aria-hidden="true"> · </span>
              <span className={cx('task-card__due', overdue && 'task-card__due--overdue')}>
                {overdue && <span aria-hidden="true">! </span>}
                {due.text}
              </span>
            </p>
            {task.detail && <p className="task-card__detail" title={task.detail}>{task.detail}</p>}
          </div>
        </div>
        <div className="task-card__actions">
          <button
            ref={editRef}
            type="button"
            className="task-card__action task-card__action--edit"
            aria-label={`Edit "${task.title}"`}
            onClick={() => {
              if (!leaving) onEdit(task);
            }}
          >
            <PencilIcon className="task-card__action-icon" />
          </button>
          <button
            ref={deleteRef}
            type="button"
            className="task-card__action task-card__action--delete"
            aria-label={`Delete "${task.title}"`}
            onClick={startDelete}
          >
            <TrashIcon className="task-card__action-icon" />
          </button>
        </div>
      </div>
    </li>
  );
}
