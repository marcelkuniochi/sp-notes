# Task List Feature Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add task/checklist support to notes with priority levels and optional due dates.

**Architecture:** Separate Zustand store (`tasksStore`) with tasks referencing notes via `noteId`. Tasks are managed inside the NoteEditor modal. Cascade delete removes tasks when their parent note is deleted.

**Tech Stack:** React, TypeScript, Zustand, CSS Modules, Vitest, Testing Library

---

### File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `src/types/index.ts` | Modify | Add `Task` interface |
| `src/stores/tasksStore.ts` | Create | Zustand store for task CRUD, filtering, cascade delete |
| `src/stores/tasksStore.test.ts` | Create | Unit tests for tasksStore |
| `src/components/TaskRow.tsx` | Create | Single task item component |
| `src/components/TaskRow.module.css` | Create | Styles for TaskRow |
| `src/components/TaskRow.test.tsx` | Create | Component tests for TaskRow |
| `src/components/TaskList.tsx` | Create | Task list section with add form |
| `src/components/TaskList.module.css` | Create | Styles for TaskList |
| `src/components/TaskList.test.tsx` | Create | Component tests for TaskList |
| `src/components/NoteEditor.tsx` | Modify | Integrate TaskList section |
| `src/App.tsx` | Modify | Wire tasksStore persistence and cascade delete |

---

### Task 1: Add Task Interface to Types

- [ ] **Step 1: Add Task interface to `src/types/index.ts`**

Append the `Task` interface after the `Note` interface in `src/types/index.ts`:

```typescript
export interface Task {
  id: string;
  noteId: string;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc -b --noEmit`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/types/index.ts
git commit -m "feat: add Task interface to types"
```

---

### Task 2: Create tasksStore with Unit Tests

- [ ] **Step 1: Write failing tests for tasksStore**

Create `src/stores/tasksStore.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { useTasksStore } from './tasksStore';
import type { Task } from '../types';

const createTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'task-1',
  noteId: 'note-1',
  title: 'Test task',
  completed: false,
  priority: 'medium',
  dueDate: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('tasksStore', () => {
  beforeEach(() => {
    useTasksStore.setState({ tasks: [] });
  });

  it('starts with empty tasks', () => {
    expect(useTasksStore.getState().tasks).toEqual([]);
  });

  it('adds a task', () => {
    const task = createTask();
    useTasksStore.getState().addTask(task);
    expect(useTasksStore.getState().tasks.length).toBe(1);
  });

  it('updates a task', () => {
    const task = createTask();
    useTasksStore.getState().addTask(task);
    useTasksStore.getState().updateTask(task.id, { title: 'Updated' });
    expect(useTasksStore.getState().tasks[0].title).toBe('Updated');
  });

  it('deletes a task', () => {
    const task = createTask();
    useTasksStore.getState().addTask(task);
    useTasksStore.getState().deleteTask(task.id);
    expect(useTasksStore.getState().tasks).toEqual([]);
  });

  it('toggles task completion', () => {
    const task = createTask();
    useTasksStore.getState().addTask(task);
    useTasksStore.getState().toggleTask(task.id);
    expect(useTasksStore.getState().tasks[0].completed).toBe(true);
  });

  it('filters tasks by noteId', () => {
    const task1 = createTask({ id: '1', noteId: 'note-1' });
    const task2 = createTask({ id: '2', noteId: 'note-2' });
    useTasksStore.getState().addTask(task1);
    useTasksStore.getState().addTask(task2);
    const result = useTasksStore.getState().getByNoteId('note-1');
    expect(result.length).toBe(1);
    expect(result[0].id).toBe('1');
  });

  it('returns overdue tasks', () => {
    const overdue = createTask({ id: '1', dueDate: '2020-01-01T00:00:00.000Z' });
    const future = createTask({ id: '2', dueDate: '2099-01-01T00:00:00.000Z' });
    const noDate = createTask({ id: '3', dueDate: null });
    useTasksStore.getState().addTask(overdue);
    useTasksStore.getState().addTask(future);
    useTasksStore.getState().addTask(noDate);
    const result = useTasksStore.getState().getOverdue();
    expect(result.length).toBe(1);
    expect(result[0].id).toBe('1');
  });

  it('deletes tasks by noteId (cascade)', () => {
    const task1 = createTask({ id: '1', noteId: 'note-1' });
    const task2 = createTask({ id: '2', noteId: 'note-1' });
    const task3 = createTask({ id: '3', noteId: 'note-2' });
    useTasksStore.getState().addTask(task1);
    useTasksStore.getState().addTask(task2);
    useTasksStore.getState().addTask(task3);
    useTasksStore.getState().deleteByNoteId('note-1');
    expect(useTasksStore.getState().tasks.length).toBe(1);
    expect(useTasksStore.getState().tasks[0].noteId).toBe('note-2');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/stores/tasksStore.test.ts`
Expected: FAIL — `tasksStore` module not found

- [ ] **Step 3: Create tasksStore implementation**

Create `src/stores/tasksStore.ts`:

```typescript
import { create } from 'zustand';
import type { Task } from '../types';

interface TasksState {
  tasks: Task[];
  addTask: (task: Task) => void;
  updateTask: (id: string, data: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  getByNoteId: (noteId: string) => Task[];
  getOverdue: () => Task[];
  deleteByNoteId: (noteId: string) => void;
}

export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: [],

  addTask: (task) => {
    set((state) => ({ tasks: [...state.tasks, task] }));
  },

  updateTask: (id, data) => {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, ...data, updatedAt: new Date().toISOString() } : task
      ),
    }));
  },

  deleteTask: (id) => {
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== id),
    }));
  },

  toggleTask: (id) => {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed, updatedAt: new Date().toISOString() }
          : task
      ),
    }));
  },

  getByNoteId: (noteId) => {
    return get().tasks.filter((task) => task.noteId === noteId);
  },

  getOverdue: () => {
    const now = new Date();
    return get().tasks.filter(
      (task) => !task.completed && task.dueDate && new Date(task.dueDate) < now
    );
  },

  deleteByNoteId: (noteId) => {
    set((state) => ({
      tasks: state.tasks.filter((task) => task.noteId !== noteId),
    }));
  },
}));
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- src/stores/tasksStore.test.ts`
Expected: All 8 tests pass

- [ ] **Step 5: Commit**

```bash
git add src/stores/tasksStore.ts src/stores/tasksStore.test.ts
git commit -m "feat: create tasksStore with CRUD, filtering, and cascade delete"
```

---

### Task 3: Create TaskRow Component with Tests

- [ ] **Step 1: Write failing tests for TaskRow**

Create `src/components/TaskRow.test.tsx`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TaskRow } from './TaskRow';
import type { Task } from '../types';

const mockTask: Task = {
  id: '1',
  noteId: 'note-1',
  title: 'Test task',
  completed: false,
  priority: 'medium',
  dueDate: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('TaskRow', () => {
  it('renders the task title', () => {
    render(
      <TaskRow
        task={mockTask}
        onToggle={() => {}}
        onUpdate={() => {}}
        onDelete={() => {}}
      />
    );
    expect(screen.getByText('Test task')).toBeTruthy();
  });

  it('shows strikethrough when completed', () => {
    const completedTask = { ...mockTask, completed: true };
    render(
      <TaskRow
        task={completedTask}
        onToggle={() => {}}
        onUpdate={() => {}}
        onDelete={() => {}}
      />
    );
    const title = screen.getByText('Test task');
    expect(title).toHaveClass('_completed_');
  });

  it('calls onToggle when checkbox is clicked', () => {
    const onToggle = vi.fn();
    render(
      <TaskRow
        task={mockTask}
        onToggle={onToggle}
        onUpdate={() => {}}
        onDelete={() => {}}
      />
    );
    fireEvent.click(screen.getByRole('checkbox'));
    expect(onToggle).toHaveBeenCalledWith('1');
  });

  it('calls onDelete when delete button is clicked', () => {
    const onDelete = vi.fn();
    render(
      <TaskRow
        task={mockTask}
        onToggle={() => {}}
        onUpdate={() => {}}
        onDelete={onDelete}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /excluir/i }));
    expect(onDelete).toHaveBeenCalledWith('1');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/components/TaskRow.test.tsx`
Expected: FAIL — `TaskRow` module not found

- [ ] **Step 3: Create TaskRow component**

Create `src/components/TaskRow.tsx`:

```typescript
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
```

- [ ] **Step 4: Create TaskRow styles**

Create `src/components/TaskRow.module.css`:

```css
.row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
}

.checkbox {
  width: 16px;
  height: 16px;
  cursor: pointer;
  flex-shrink: 0;
}

.title {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 13px;
  padding: 2px 4px;
  outline: none;
  border-bottom: 1px solid transparent;
}

.title:focus {
  border-bottom-color: #4a4aff;
}

.completed {
  text-decoration: line-through;
  color: #999;
}

.prioritySelect {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 11px;
  padding: 2px 4px;
  background: #fff;
  cursor: pointer;
}

.dateInput {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 11px;
  padding: 2px 4px;
}

.dateInput.overdue {
  border-color: #d94a4a;
  background: #fff0f0;
}

.overdueBadge {
  font-size: 10px;
  color: #d94a4a;
  background: #fff0f0;
  padding: 1px 6px;
  border-radius: 8px;
  font-weight: 500;
}

.deleteBtn {
  background: transparent;
  border: none;
  font-size: 18px;
  color: #ccc;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;
}

.deleteBtn:hover {
  color: #d94a4a;
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- src/components/TaskRow.test.tsx`
Expected: All 4 tests pass

- [ ] **Step 6: Commit**

```bash
git add src/components/TaskRow.tsx src/components/TaskRow.module.css src/components/TaskRow.test.tsx
git commit -m "feat: create TaskRow component with priority, due date, and overdue detection"
```

---

### Task 4: Create TaskList Component with Tests

- [ ] **Step 1: Write failing tests for TaskList**

Create `src/components/TaskList.test.tsx`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TaskList } from './TaskList';
import { useTasksStore } from '../stores/tasksStore';
import type { Task } from '../types';

const mockTasks: Task[] = [
  {
    id: '1',
    noteId: 'note-1',
    title: 'Task one',
    completed: false,
    priority: 'high',
    dueDate: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    noteId: 'note-1',
    title: 'Task two',
    completed: true,
    priority: 'low',
    dueDate: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

beforeEach(() => {
  useTasksStore.setState({ tasks: [] });
});

describe('TaskList', () => {
  it('renders tasks for the given noteId', () => {
    useTasksStore.setState({ tasks: mockTasks });
    render(<TaskList noteId="note-1" />);
    expect(screen.getByText('Task one')).toBeTruthy();
    expect(screen.getByText('Task two')).toBeTruthy();
  });

  it('shows empty message when no tasks', () => {
    render(<TaskList noteId="note-1" />);
    expect(screen.getByText(/nenhuma tarefa/i)).toBeTruthy();
  });

  it('adds a new task when clicking add button', () => {
    render(<TaskList noteId="note-1" />);
    fireEvent.click(screen.getByText(/adicionar tarefa/i));
    expect(useTasksStore.getState().tasks.length).toBe(1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/components/TaskList.test.tsx`
Expected: FAIL — `TaskList` module not found

- [ ] **Step 3: Create TaskList component**

Create `src/components/TaskList.tsx`:

```typescript
import { useState } from 'react';
import styles from './TaskList.module.css';
import { useTasksStore } from '../stores/tasksStore';
import { TaskRow } from './TaskRow';
import { generateId } from '../utils/generateId';
import type { Task } from '../types';

interface TaskListProps {
  noteId: string;
}

export function TaskList({ noteId }: TaskListProps) {
  const tasks = useTasksStore((s) => s.tasks.filter((t) => t.noteId === noteId));
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [error, setError] = useState('');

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
    setNewTitle('');
    setShowAdd(false);
    setError('');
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

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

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
              if (e.key === 'Escape') {
                setShowAdd(false);
                setNewTitle('');
                setError('');
              }
            }}
          />
          {error && <span className={styles.error}>{error}</span>}
          <div className={styles.addActions}>
            <button
              className={styles.cancelBtn}
              onClick={() => {
                setShowAdd(false);
                setNewTitle('');
                setError('');
              }}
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
```

- [ ] **Step 4: Create TaskList styles**

Create `src/components/TaskList.module.css`:

```css
.container {
  border-top: 1px solid #e0e0e0;
  padding-top: 12px;
  margin-top: 12px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.label {
  font-size: 12px;
  font-weight: 600;
  color: #4a4aff;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.addBtn {
  border: none;
  background: transparent;
  color: #4a4aff;
  font-size: 12px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
}

.addBtn:hover {
  background: #e8e8ff;
}

.empty {
  font-size: 12px;
  color: #999;
  margin: 8px 0;
}

.addRow {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 0;
}

.addInput {
  padding: 6px 8px;
  border: 1px solid #d0d0d0;
  border-radius: 4px;
  font-size: 13px;
}

.addInput:focus {
  border-color: #4a4aff;
  outline: none;
}

.error {
  font-size: 11px;
  color: #d94a4a;
}

.addActions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}

.cancelBtn {
  padding: 4px 10px;
  border: 1px solid #d0d0d0;
  background: #fff;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.saveBtn {
  padding: 4px 10px;
  border: none;
  background: #4a4aff;
  color: #fff;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.saveBtn:hover {
  background: #3a3ae0;
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- src/components/TaskList.test.tsx`
Expected: All 3 tests pass

- [ ] **Step 6: Commit**

```bash
git add src/components/TaskList.tsx src/components/TaskList.module.css src/components/TaskList.test.tsx
git commit -m "feat: create TaskList component with add form and task grouping"
```

---

### Task 5: Integrate TaskList into NoteEditor

- [ ] **Step 1: Modify NoteEditor to include TaskList**

Update `src/components/NoteEditor.tsx` to:
1. Accept `noteId` as a prop (for existing notes)
2. Import and render `TaskList` below the category selector

Replace the entire file content:

```typescript
import { useState } from 'react';
import styles from './NoteEditor.module.css';
import type { Note, Category } from '../types';
import { generateId } from '../utils/generateId';
import { TaskList } from './TaskList';

interface NoteEditorProps {
  note?: Note | null;
  categories: Category[];
  onSave: (note: Note) => void;
  onClose: () => void;
}

export function NoteEditor({ note, categories, onSave, onClose }: NoteEditorProps) {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [categoryId, setCategoryId] = useState(note?.categoryId || categories[0]?.id || '');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!content.trim()) {
      setError('O conteúdo não pode estar vazio');
      return;
    }

    const now = new Date().toISOString();
    const noteData: Note = note
      ? { ...note, title, content, categoryId, updatedAt: now }
      : {
          id: generateId(),
          title,
          content,
          categoryId,
          archived: false,
          createdAt: now,
          updatedAt: now,
        };

    onSave(noteData);
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>{note ? 'Editar Nota' : 'Nova Nota'}</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            ×
          </button>
        </div>
        <div className={styles.form}>
          <input
            type="text"
            placeholder="Título (opcional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={styles.titleInput}
          />
          <textarea
            placeholder="Conteúdo da nota..."
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setError('');
            }}
            className={styles.contentInput}
            rows={12}
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={styles.categorySelect}
          >
            {!categoryId && <option value="">Selecione uma categoria</option>}
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {error && <p className={styles.error}>{error}</p>}
          {note && <TaskList noteId={note.id} />}
          <div className={styles.actions}>
            <button className={styles.cancelBtn} onClick={onClose}>
              Cancelar
            </button>
            <button className={styles.saveBtn} onClick={handleSave}>
              Salvar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc -b --noEmit`
Expected: No errors

- [ ] **Step 3: Run all tests**

Run: `npm test`
Expected: All tests pass (32 existing + 15 new = 47)

- [ ] **Step 4: Commit**

```bash
git add src/components/NoteEditor.tsx
git commit -m "feat: integrate TaskList into NoteEditor for existing notes"
```

---

### Task 6: Wire tasksStore Persistence and Cascade Delete in App

- [ ] **Step 1: Add tasks persistence and cascade delete to App.tsx**

Update `src/App.tsx`:
1. Import `useTasksStore`
2. Add `useLocalStorage` for tasks
3. Sync tasks store with localStorage
4. Add cascade delete when a note is deleted

Replace the entire file content:

```typescript
import { useState, useCallback, useEffect } from 'react';
import { useNotesStore } from './stores/notesStore';
import { useCategoriesStore } from './stores/categoriesStore';
import { useTasksStore } from './stores/tasksStore';
import type { Note, Task } from './types';
import { Sidebar } from './components/Sidebar';
import { NoteList } from './components/NoteList';
import { NoteEditor } from './components/NoteEditor';
import { CategoryManager } from './components/CategoryManager';
import { ArchiveView } from './components/ArchiveView';
import styles from './App.module.css';

type View = 'main' | 'archive';

function App() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<View>('main');
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);

  const seedDefaults = useCategoriesStore((s) => s.seedDefaults);

  useEffect(() => {
    seedDefaults();
  }, [seedDefaults]);

  const allCategories = useCategoriesStore((s) => s.categories);
  const notes = useNotesStore((s) => s.notes);
  const archivedNotes = notes.filter((n) => n.archived);

  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const item = localStorage.getItem('sp-tasks');
      return item ? JSON.parse(item) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    useTasksStore.setState({ tasks });
  }, []);

  useEffect(() => {
    const unsub = useTasksStore.subscribe((state) => {
      try {
        localStorage.setItem('sp-tasks', JSON.stringify(state.tasks));
      } catch (e) {
        console.error('Failed to save tasks to localStorage:', e);
      }
    });
    return unsub;
  }, []);

  const filteredNotes = (() => {
    if (searchQuery) {
      const lower = searchQuery.toLowerCase();
      return notes.filter(
        (n) => !n.archived && (n.title.toLowerCase().includes(lower) || n.content.toLowerCase().includes(lower))
      );
    }
    if (activeCategory) {
      return notes.filter((n) => !n.archived && n.categoryId === activeCategory);
    }
    return notes.filter((n) => !n.archived);
  })();

  const handleSaveNote = useCallback((note: Note) => {
    const store = useNotesStore.getState();
    const existing = store.notes.find((n) => n.id === note.id);
    if (existing) {
      store.updateNote(note.id, note);
    } else {
      store.addNote(note);
    }
    setShowEditor(false);
    setEditingNote(null);
  }, []);

  const handleDeleteNote = useCallback((id: string) => {
    useTasksStore.getState().deleteByNoteId(id);
    useNotesStore.getState().deleteNote(id);
  }, []);

  const handleArchiveNote = useCallback((id: string) => {
    useNotesStore.getState().archiveNote(id);
  }, []);

  const handleUnarchiveNote = useCallback((id: string) => {
    useNotesStore.getState().unarchiveNote(id);
  }, []);

  const handleEditNote = useCallback((note: Note) => {
    setEditingNote(note);
    setShowEditor(true);
  }, []);

  const handleOpenNewNote = useCallback(() => {
    setEditingNote(null);
    setShowEditor(true);
  }, []);

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.logo}>SP Notes</h1>
        <input
          type="text"
          placeholder="Buscar notas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
      </header>
      <div className={styles.layout}>
        {view === 'main' && (
          <>
            <Sidebar
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              onOpenCategoryManager={() => setShowCategoryManager(true)}
              onOpenArchive={() => setView('archive')}
            />
            <main className={styles.main}>
              <div className={styles.mainHeader}>
                <h2>
                  {activeCategory
                    ? allCategories.find((c) => c.id === activeCategory)?.name || 'Notas'
                    : 'Todas as notas'}
                </h2>
                <button className={styles.newNoteBtn} onClick={handleOpenNewNote}>
                  + Nova Nota
                </button>
              </div>
              <NoteList
                notes={filteredNotes}
                categories={allCategories}
                onEditNote={handleEditNote}
                onArchiveNote={handleArchiveNote}
                onUnarchiveNote={handleUnarchiveNote}
                onDeleteNote={handleDeleteNote}
              />
            </main>
          </>
        )}
        {view === 'archive' && (
          <ArchiveView
            notes={archivedNotes}
            categories={allCategories}
            onEditNote={handleEditNote}
            onUnarchiveNote={handleUnarchiveNote}
            onDeleteNote={handleDeleteNote}
            onBack={() => setView('main')}
          />
        )}
      </div>
      {showEditor && (
        <NoteEditor
          note={editingNote}
          categories={allCategories}
          onSave={handleSaveNote}
          onClose={() => {
            setShowEditor(false);
            setEditingNote(null);
          }}
        />
      )}
      {showCategoryManager && (
        <CategoryManager onClose={() => setShowCategoryManager(false)} />
      )}
    </div>
  );
}

export default App;
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc -b --noEmit`
Expected: No errors

- [ ] **Step 3: Run all tests**

Run: `npm test`
Expected: All 47 tests pass

- [ ] **Step 4: Run production build**

Run: `npm run build`
Expected: Build succeeds

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx
git commit -m "feat: wire tasksStore persistence and cascade delete in App"
```

---

### Task 7: Final Verification

- [ ] **Step 1: Run full test suite**

Run: `npm test`
Expected: All tests pass

- [ ] **Step 2: Run lint**

Run: `npm run lint`
Expected: No errors or warnings

- [ ] **Step 3: Run type check**

Run: `npx tsc -b --noEmit`
Expected: No errors

- [ ] **Step 4: Run production build**

Run: `npm run build`
Expected: Build succeeds
