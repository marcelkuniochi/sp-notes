import { useState, useMemo } from 'react';
import styles from './TaskList.module.css';
import { useTasksStore } from '../stores/tasksStore';
import { TaskRow } from './TaskRow';
import { generateId } from '../utils/generateId';
import type { Task } from '../types';

interface TaskListProps {
  noteId: string;
}

export function TaskList({ noteId }: TaskListProps) {
  const allTasks = useTasksStore((s) => s.tasks);
  const tasks = useMemo(
    () => allTasks.filter((t) => t.noteId === noteId),
    [allTasks, noteId]
  );
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [error, setError] = useState('');

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  const resetForm = () => {
    setShowAdd(false);
    setNewTitle('');
    setError('');
  };

  const handleAdd = () => {
    if (!newTitle.trim()) {
      setError('O nome da tarefa é obrigatório');
      return;
    }
    const now = new Date().toISOString();
    const task: Task = {
      id: generateId(),
      noteId,
      title: newTitle.trim(),
      completed: false,
      priority: 'medium',
      dueDate: null,
      createdAt: now,
      updatedAt: now,
    };
    useTasksStore.getState().addTask(task);
    resetForm();
  };

  const handleToggle = (id: string) => {
    useTasksStore.getState().toggleTask(id);
  };

  const handleUpdate = (id: string, data: Partial<Task>) => {
    useTasksStore.getState().updateTask(id, data);
  };

  const handleDelete = (id: string) => {
    useTasksStore.getState().deleteTask(id);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.label}>
          Tarefas ({tasks.length})
        </span>
        {!showAdd && (
          <button
            className={styles.addBtn}
            onClick={() => setShowAdd(true)}
          >
            + Adicionar tarefa
          </button>
        )}
      </div>

      {tasks.length === 0 && !showAdd && (
        <p className={styles.empty}>Nenhuma tarefa. Clique em "Adicionar tarefa" para criar uma.</p>
      )}

      {activeTasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          onToggle={handleToggle}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      ))}

      {completedTasks.length > 0 && (
        <div className={styles.completedHeader}>
          <span className={styles.completedLabel}>ConcluÃ­das ({completedTasks.length})</span>
        </div>
      )}

      {completedTasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          onToggle={handleToggle}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      ))}

      {showAdd && (
        <div className={styles.addRow}>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value);
              setError('');
            }}
            placeholder="Nome da tarefa"
            className={styles.addInput}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
              if (e.key === 'Escape') resetForm();
            }}
          />
          {error && <span className={styles.error}>{error}</span>}
          <div className={styles.addActions}>
            <button
              className={styles.cancelBtn}
              onClick={resetForm}
            >
              Cancelar
            </button>
            <button className={styles.saveBtn} onClick={handleAdd}>
              Adicionar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
