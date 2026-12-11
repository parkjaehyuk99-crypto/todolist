import TaskCard from '../TaskCard/TaskCard.jsx';
import './TaskList.css';

export default function TaskList({ tasks, now, editingId, focusRequest, isMobile, onToggle, onEdit, onDelete }) {
  return (
    <ul className="task-list">
      {tasks.map(t => (
        <TaskCard
          key={t.id}
          task={t}
          now={now}
          editing={editingId === t.id}
          focusRequest={focusRequest?.id === t.id ? focusRequest : null}
          isMobile={isMobile}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
