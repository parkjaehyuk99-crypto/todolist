import { useEffect, useRef, useState } from 'react';
import { cx } from '../../lib/cx.js';
import { dueLabel, isMissed } from '../../lib/tasks.js';
import { LEAVE_MS, prefersReducedMotion } from '../../lib/motion.js';
import PriorityBadge from '../PriorityBadge/PriorityBadge.jsx';
import { CheckIcon, MoreIcon, PencilIcon, TrashIcon } from '../Icons/Icons.jsx';
import './TaskCard.css';

// One button shape for both places it is used: the inline row (wide screens) and the
// mobile menu panel. Only the menu renders the text label next to the icon.
function ActionButton({ buttonRef, modifier, Icon, label, title, withLabel, onClick }) {
  return (
    <button
      ref={buttonRef}
      type="button"
      className={cx('task-card__action', modifier)}
      aria-label={`${label} "${title}"`}
      onClick={onClick}
    >
      <Icon className="task-card__action-icon" />
      {withLabel && <span className="task-card__action-label">{label}</span>}
    </button>
  );
}

export default function TaskCard({ task, now, editing, focusRequest, isMobile, onToggle, onEdit, onDelete }) {
  const [leaving, setLeaving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const checkboxRef = useRef(null);
  const editRef = useRef(null);
  const deleteRef = useRef(null);
  const menuRef = useRef(null);
  const panelRef = useRef(null);
  const doneRef = useRef(false);
  const timerRef = useRef(null);
  const onDeleteRef = useRef(onDelete);

  const done = task.done;
  const missed = isMissed(task, now);
  const due = dueLabel(task, now);
  const overdue = due.overdue;
  // Deterministic, so no useId is needed to tie the trigger to its panel.
  const panelId = `task-card-menu-${task.id}`;

  useEffect(() => {
    if (!focusRequest) return;
    // On mobile the edit button exists only while the menu is open, so the trigger stands in
    // for it. App's fallback does not fire while the card is still visible, and focus would
    // otherwise land on <body>.
    const el = { checkbox: checkboxRef, edit: isMobile ? menuRef : editRef }[focusRequest.part]?.current;
    if (!el) return;
    // preventScroll keeps the page still; starting an edit scrolls the page up to the composer
    // though, so the card may be off-screen - scroll it back or the focus ring is invisible.
    el.focus({ preventScroll: true });
    if (focusRequest.part === 'edit') {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest]);

  // Opening the menu moves focus to the first item; the browser scrolls it into view by itself.
  useEffect(() => {
    if (!menuOpen) return;
    editRef.current?.focus();
  }, [menuOpen]);

  // Close paths 1 (outside pointer) and 2 (Escape), bound only while the menu is open.
  // pointerdown fires before click, so tapping another card's trigger closes this menu first.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = e => {
      if (panelRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      // No focus restore here: the pointer is already on its way to another control.
      setMenuOpen(false);
    };
    const onKeyDown = e => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      menuRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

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

  // Close path 3: Tab out of the last item. The trigger counts as part of the widget here
  // (as it does in path 1): focusing it must not close the panel, or its own click would
  // toggle an already-closed menu straight back open.
  const handlePanelBlur = e => {
    const next = e.relatedTarget;
    if (panelRef.current?.contains(next) || menuRef.current?.contains(next)) return;
    setMenuOpen(false);
  };

  // The leaving card already blocks pointer events, but closing explicitly keeps a crisp
  // menu from hovering over a card that is fading out.
  const handleMenuDelete = () => {
    setMenuOpen(false);
    menuRef.current?.focus({ preventScroll: true });
    startDelete();
  };

  // No focus restore: the composer takes focus right after, and its effect runs last.
  const handleMenuEdit = () => {
    setMenuOpen(false);
    onEdit(task);
  };

  return (
    <li
      className={cx(
        'task-card',
        done && 'task-card--done',
        missed && 'task-card--missed',
        editing && 'task-card--editing',
        leaving && 'task-card--leaving',
        menuOpen && 'task-card--menu-open',
      )}
      onAnimationEnd={handleAnimationEnd}
    >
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
      {isMobile ? (
        <>
          <button
            ref={menuRef}
            type="button"
            className="task-card__action task-card__menu"
            aria-label={`Actions for "${task.title}"`}
            aria-expanded={menuOpen}
            aria-controls={panelId}
            onClick={() => {
              if (!leaving) setMenuOpen(open => !open);
            }}
          >
            <MoreIcon className="task-card__action-icon" />
          </button>
          {menuOpen && (
            <div
              ref={panelRef}
              id={panelId}
              className="task-card__actions task-card__actions--menu"
              onBlur={handlePanelBlur}
            >
              <ActionButton
                buttonRef={editRef}
                modifier="task-card__action--edit"
                Icon={PencilIcon}
                label="Edit"
                title={task.title}
                withLabel
                onClick={handleMenuEdit}
              />
              <ActionButton
                buttonRef={deleteRef}
                modifier="task-card__action--delete"
                Icon={TrashIcon}
                label="Delete"
                title={task.title}
                withLabel
                onClick={handleMenuDelete}
              />
            </div>
          )}
        </>
      ) : (
        <div className="task-card__actions">
          <ActionButton
            buttonRef={editRef}
            modifier="task-card__action--edit"
            Icon={PencilIcon}
            label="Edit"
            title={task.title}
            onClick={() => {
              if (!leaving) onEdit(task);
            }}
          />
          <ActionButton
            buttonRef={deleteRef}
            modifier="task-card__action--delete"
            Icon={TrashIcon}
            label="Delete"
            title={task.title}
            onClick={startDelete}
          />
        </div>
      )}
    </li>
  );
}
