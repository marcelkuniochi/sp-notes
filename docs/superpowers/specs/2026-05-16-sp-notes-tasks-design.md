# SP Notes - Task List Feature Design

## Overview

Add task/checklist support to notes. Each note can have an arbitrary number of tasks with priority levels and optional due dates. Tasks are managed inside the NoteEditor modal.

## Data Model

### Task

```typescript
interface Task {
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

- `noteId` references `Note.id`
- `dueDate` is nullable ISO 8601 string
- `priority` defaults to `'medium'`
- `completed` defaults to `false`

## Architecture

### tasksStore (Zustand)

```
- tasks: Task[]
- addTask(task)
- updateTask(id, data)
- deleteTask(id)
- toggleTask(id)
- getByNoteId(noteId): Task[]
- getOverdue(): Task[]
- deleteByNoteId(noteId)
```

### Cascade Delete

When `deleteNote(id)` is called on the notesStore, it also calls `deleteByNoteId(id)` on the tasksStore to remove all associated tasks.

### Persistence

Tasks are stored in LocalStorage under key `sp-tasks`, using the same `useLocalStorage` hook as notes and categories.

## UI Design

### NoteEditor Extension

Below the category selector in the NoteEditor modal, a "Tarefas" section:

```
┌──────────────────────────────────────┐
│ Título: [Planejamento Sprint 12]     │
│ Conteúdo: [textarea...]              │
│ Categoria: [Trabalho ▼]              │
│                                      │
│ ──── Tarefas (3) ──────────────────  │
│ [☐] Revisar PR #42      🔴 15/05    │
│ [☐] Escrever testes     🟡 18/05    │
│ [☑] Setup do repo       ⚪ —        │
│                                      │
│ [+ Adicionar tarefa]                 │
└──────────────────────────────────────┘
```

**Interaction details:**
- Clicking "Adicionar tarefa" opens an inline editable row
- Each task has: checkbox, editable title text, priority selector (low/medium/high), optional date picker
- Completed tasks move to the bottom with strikethrough text
- Overdue incomplete tasks show a red "Atrasada" badge
- Tasks are saved immediately on change (no separate save button for tasks)
- The note save button still validates content but not tasks

### TaskRow Component

Individual task item:
- Checkbox to toggle completion
- Inline text input for title (double-click to edit, or always editable)
- Priority badge: 🔴 high, 🟡 medium, ⚪ low
- Due date display or date picker
- Delete button (X) on hover

## Error Handling

| Scenario | Behavior |
|----------|----------|
| Task without title | Block creation, show inline error |
| Due date in the past | Show "Atrasada" badge in red |
| Note deleted | All associated tasks removed automatically |
| LocalStorage full | Same behavior as notes — error logged, data in memory |

## Project Structure Changes

```
src/
  types/
    index.ts              # Add Task interface
  stores/
    tasksStore.ts         # NEW: Zustand store for tasks
  components/
    TaskRow.tsx           # NEW: Single task item
    TaskList.tsx          # NEW: Task list section
    NoteEditor.tsx        # Modified: Add task section
  App.tsx                 # Modified: Wire tasksStore
```

## Testing Strategy

- **Unit:** `tasksStore.test.ts` — CRUD, toggle, getByNoteId, getOverdue, deleteByNoteId
- **Component:** `TaskRow.test.tsx`, `TaskList.test.tsx` — render, add, toggle, delete, priority/due date display
- **Integration:** Verify cascade delete when note is removed
- Estimated: ~15 new tests
