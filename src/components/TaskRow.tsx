import styles from './TaskRow.module.css';
import type { Task } from '../types';

interface TaskRowProps {
  task: Task;
  onToggle: (id: string) => void;
  onUpdate: (id: string, data: Partial<Task>) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_LABELS: Record<Task['priority'], string> = {
  high: 'Alta',
  medium: 'Média',
  low: 'Baixa',
};

const PRIORITY_COLORS: Record<Task['priority'], string> = {
  high: '#d94a4a',
  medium: '#d9c64a',
  low: '#888',
};

export function TaskRow({ task, onToggle, onUpdate, onDelete }: TaskRowProps) {
  const isOverdue =
    !task.completed && task.dueDate && new Date(task.dueDate) < new Date();

  return (
    <div className={styles.row}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.id)}
        className={styles.checkbox}
      />
      <input
        type="text"
        value={task.title}
        onChange={(e) => onUpdate(task.id, { title: e.target.value })}
        className={`${styles.title} ${task.completed ? styles.completed : ''}`}
        placeholder="Nome da tarefa"
      />
      <select
        value={task.priority}
        onChange={(e) =>
          onUpdate(task.id, { priority: e.target.value as Task['priority'] })
        }
        className={styles.prioritySelect}
        title={PRIORITY_LABELS[task.priority]}
        style={{ color: PRIORITY_COLORS[task.priority] }}
      >
        <option value="high">Alta</option>
        <option value="medium">Média</option>
        <option value="low">Baixa</option>
      </select>
      <input
        type="date"
        value={task.dueDate || ''}
        onChange={(e) =>
          onUpdate(task.id, { dueDate: e.target.value || null })
        }
        className={`${styles.dateInput} ${isOverdue ? styles.overdue : ''}`}
      />
      {isOverdue && <span className={styles.overdueBadge}>Atrasada</span>}
      <button
        onClick={() => onDelete(task.id)}
        className={styles.deleteBtn}
        aria-label="Excluir tarefa"
      >
        ×
      </button>
    </div>
  );
}
