import { useEffect, useRef, useState } from 'react';
import { cx } from '../../lib/cx.js';
import { dueLabel, isMissed } from '../../lib/tasks.js';
import { LEAVE_MS, prefersReducedMotion } from '../../lib/motion.js';
import { useI18n } from '../../hooks/useI18n.js';
import PriorityBadge from '../PriorityBadge/PriorityBadge.jsx';
import { CheckIcon, MoreIcon, PencilIcon, TrashIcon } from '../Icons/Icons.jsx';
import './TaskCard.css';

// 인라인 행(넓은 화면)과 모바일 메뉴 패널 양쪽에서 같은 버튼 모양을 쓴다.
// 아이콘 옆 텍스트 라벨은 메뉴에서만 렌더한다.
function ActionButton({ buttonRef, modifier, Icon, label, title, withLabel, onClick }) {
  const { t } = useI18n();
  return (
    <button
      ref={buttonRef}
      type="button"
      className={cx('task-card__action', modifier)}
      aria-label={t('taskCard.action.aria', { label, title })}
      onClick={onClick}
    >
      <Icon className="task-card__action-icon" />
      {withLabel && <span className="task-card__action-label">{label}</span>}
    </button>
  );
}

export default function TaskCard({ task, now, editing, focusRequest, isMobile, onToggle, onEdit, onDelete }) {
  const { lang, t } = useI18n();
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
  const due = dueLabel(task, now, lang);
  const overdue = due.overdue;
  // 값이 결정적이라 트리거와 패널을 묶는 데 useId가 필요 없다.
  const panelId = `task-card-menu-${task.id}`;

  useEffect(() => {
    if (!focusRequest) return;
    // 모바일에서 수정 버튼은 메뉴가 열려 있을 때만 존재하므로 트리거가 그 역할을 대신한다.
    // App의 폴백은 카드가 아직 보이는 동안에는 발동하지 않아서, 이게 없으면 포커스가 <body>로 떨어진다.
    const el = { checkbox: checkboxRef, edit: isMobile ? menuRef : editRef }[focusRequest.part]?.current;
    if (!el) return;
    // preventScroll로 페이지를 고정한다. 다만 편집을 시작하면 Composer로 화면이 올라가 카드가
    // 화면 밖일 수 있으므로, 다시 스크롤해 주지 않으면 포커스 링이 보이지 않는다.
    el.focus({ preventScroll: true });
    if (focusRequest.part === 'edit') {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest]);

  // 메뉴가 열리면 첫 항목으로 포커스를 옮긴다. 화면 안으로 스크롤하는 건 브라우저가 알아서 한다.
  useEffect(() => {
    if (!menuOpen) return;
    editRef.current?.focus();
  }, [menuOpen]);

  // 닫힘 경로 1(바깥 포인터)과 2(Escape). 메뉴가 열려 있는 동안에만 등록한다.
  // pointerdown이 click보다 먼저라, 다른 카드의 트리거를 눌러도 이 메뉴가 먼저 닫힌다.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = e => {
      if (panelRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      // 여기서는 포커스를 되돌리지 않는다. 포인터가 이미 다른 컨트롤로 향하고 있다.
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

  // 항상 최신 onDelete를 호출한다. 타임아웃·언마운트 경로는 그걸 만든 렌더보다 오래 살아남는다.
  useEffect(() => {
    onDeleteRef.current = onDelete;
  });

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    clearTimeout(timerRef.current);
    onDeleteRef.current(task.id);
  };

  // 퇴장 애니메이션 도중 언마운트돼도(예: 필터 변경) 삭제는 조용히 취소되지 않고 확정돼야 한다.
  // timerRef는 퇴장 애니메이션이 도는 동안에만 설정되므로 StrictMode의 마운트 점검에는 걸리지 않는다.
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

  // 닫힘 경로 3: 마지막 항목에서 Tab으로 빠져나갈 때. 여기서 트리거는 경로 1과 마찬가지로
  // 위젯의 일부로 친다. 트리거에 포커스가 갔다고 패널을 닫아버리면, 뒤이은 클릭이
  // 이미 닫힌 메뉴를 곧바로 다시 여는 토글이 돼버린다.
  const handlePanelBlur = e => {
    const next = e.relatedTarget;
    if (panelRef.current?.contains(next) || menuRef.current?.contains(next)) return;
    setMenuOpen(false);
  };

  // 퇴장 중인 카드는 이미 포인터 이벤트를 막지만, 명시적으로 닫아야
  // 사라지는 카드 위에 또렷한 메뉴만 남는 장면을 피할 수 있다.
  const handleMenuDelete = () => {
    setMenuOpen(false);
    menuRef.current?.focus({ preventScroll: true });
    startDelete();
  };

  // 포커스를 되돌리지 않는다. 곧바로 Composer가 포커스를 가져가고, 그 effect가 가장 나중에 실행된다.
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
          aria-label={t(task.done ? 'taskCard.toggle.notDone' : 'taskCard.toggle.done', { title: task.title })}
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
          <span className="task-card__category">{t(`category.${task.category}`)}</span>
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
            aria-label={t('taskCard.menu', { title: task.title })}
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
                label={t('taskCard.edit')}
                title={task.title}
                withLabel
                onClick={handleMenuEdit}
              />
              <ActionButton
                buttonRef={deleteRef}
                modifier="task-card__action--delete"
                Icon={TrashIcon}
                label={t('taskCard.delete')}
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
            label={t('taskCard.edit')}
            title={task.title}
            onClick={() => {
              if (!leaving) onEdit(task);
            }}
          />
          <ActionButton
            buttonRef={deleteRef}
            modifier="task-card__action--delete"
            Icon={TrashIcon}
            label={t('taskCard.delete')}
            title={task.title}
            onClick={startDelete}
          />
        </div>
      )}
    </li>
  );
}
