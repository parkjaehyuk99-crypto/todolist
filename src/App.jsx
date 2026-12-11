import { useEffect, useRef, useState } from 'react';
import { cx } from './lib/cx.js';
import { createTask, isMissed, neighborId } from './lib/tasks.js';
import { prefersReducedMotion } from './lib/motion.js';
import { MOBILE_QUERY } from './lib/media.js';
import { useNow } from './hooks/useNow.js';
import { useMediaQuery } from './hooks/useMediaQuery.js';
import { useTasks } from './hooks/useTasks.js';
import { useComposer } from './hooks/useComposer.js';
import { useTheme } from './hooks/useTheme.js';
import ThemeSwitch from './components/ThemeSwitch/ThemeSwitch.jsx';
import Composer from './components/Composer/Composer.jsx';
import FilterBar from './components/FilterBar/FilterBar.jsx';
import ProgressMeter from './components/ProgressMeter/ProgressMeter.jsx';
import SampleNote from './components/SampleNote/SampleNote.jsx';
import TaskList from './components/TaskList/TaskList.jsx';
import EmptyState from './components/EmptyState/EmptyState.jsx';
import Toast from './components/Toast/Toast.jsx';
import { StarIcon } from './components/Icons/Icons.jsx';
import './App.css';

export default function App() {
  const now = useNow();
  // 여기서 한 번만 구독한다. 카드마다 구독하면 TaskCard 수만큼 리스너가 붙는다.
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const theme = useTheme();
  const composer = useComposer();
  const tasks = useTasks(now);
  const { filter, undo, visible, counts, hasTasks, hasSamples } = tasks;
  const bannerRef = useRef(null);
  const [focusRequest, setFocusRequest] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const editingId = composer.state.editingId;

  const announce = text => setAnnouncement(text);

  // 토스트 자동 닫힘: 새로 삭제하면 undo.id가 바뀌고 5초 타이머가 다시 시작된다.
  useEffect(() => {
    if (!undo?.active) return undefined;
    const t = setTimeout(() => tasks.dismissUndo(undo.id), 5000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [undo?.id, undo?.active]);

  // 자식 effect 이후에 실행된다. 요청한 카드가 사라졌으면 Composer로 되돌린다.
  useEffect(() => {
    if (!focusRequest) return;
    if (!visible.some(t => t.id === focusRequest.id)) composer.focusCurrent();
    setFocusRequest(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest]);

  const handleCommit = (fields, id) => {
    const existing = id ? tasks.tasks.find(t => t.id === id) : null;
    if (existing) {
      tasks.update(id, fields);
      announce(`Saved "${fields.title}"`);
    } else {
      tasks.add(createTask(fields, Date.now()));
      announce(`Added "${fields.title}"`);
    }
  };

  const handleToggle = (id, done) => {
    const t = tasks.tasks.find(x => x.id === id);
    if (!t) return;
    const nb = done ? 'done' : (isMissed({ ...t, done: false }, now) ? 'missed' : 'active');
    const target = filter === 'all' || nb === filter ? id : neighborId(visible, id);
    tasks.toggle(id, done);
    if (target) setFocusRequest({ id: target, part: 'checkbox', nonce: Date.now() });
    else composer.focusCurrent();
  };

  const handleDelete = id => {
    const next = neighborId(visible, id);
    const wasEditing = editingId === id;
    tasks.remove(id);
    if (next) {
      if (wasEditing) composer.reset();
      setFocusRequest({ id: next, part: 'checkbox', nonce: Date.now() });
    } else if (wasEditing) {
      // focusCurrent()는 초기화 이전 스텝을 쓰는데 그 ref는 이미 언마운트됐을 수 있다. 초기화 이후 스텝에 포커스를 준다.
      composer.reset({ focus: true });
    } else {
      composer.focusCurrent();
    }
  };

  const handleEdit = task => {
    composer.startEdit(task);
    bannerRef.current?.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const handleCancelEdit = id => {
    composer.reset();
    setFocusRequest({ id, part: 'edit', nonce: Date.now() });
  };

  const handleUndo = () => {
    if (!undo) return;
    const first = [...undo.items].sort((a, b) => a.index - b.index)[0]?.task.id;
    tasks.undo();
    announce('Restored');
    if (first) setFocusRequest({ id: first, part: 'checkbox', nonce: Date.now() });
  };

  const handleClearSamples = () => {
    const editingTask = tasks.tasks.find(t => t.id === editingId);
    const wasEditingSample = !!editingTask?.sample;
    if (wasEditingSample) composer.reset({ focus: true });
    tasks.clearSamples();
    if (!wasEditingSample) composer.focusCurrent();
  };

  return (
    <div className="app">
      <div className="app__frame">
        <header className="app__header">
          <h1 className="app__title">
            TODO list <StarIcon className="app__title-star" />
          </h1>
          <ThemeSwitch checked={theme.isDark} onChange={theme.toggle} />
        </header>
        <hr className="app__rule" />
        <Composer
          ref={bannerRef}
          composer={composer}
          compact={hasTasks}
          onCommit={handleCommit}
          onCancelEdit={handleCancelEdit}
        />
        <section className={cx('app__board', hasTasks && 'app__board--compact')} aria-labelledby="board-title">
          <h2 id="board-title" className="sr-only">Your tasks</h2>
          <div className="app__toolbar">
            <FilterBar filter={filter} counts={counts} onChange={tasks.setFilter} />
            <ProgressMeter done={counts.done} total={counts.all} />
          </div>
          {hasSamples && <SampleNote onClear={handleClearSamples} />}
          {visible.length ? (
            <TaskList
              tasks={visible}
              now={now}
              editingId={editingId}
              focusRequest={focusRequest}
              isMobile={isMobile}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ) : (
            <EmptyState filter={filter} />
          )}
        </section>
      </div>
      <Toast message={undo?.message ?? ''} visible={!!undo?.active} onUndo={handleUndo} />
      <p className="sr-only" aria-live="polite">{announcement}</p>
    </div>
  );
}
