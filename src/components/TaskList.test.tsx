import { describe, it, expect, beforeEach } from 'vitest';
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
    expect(screen.getByDisplayValue('Task one')).toBeTruthy();
    expect(screen.getByDisplayValue('Task two')).toBeTruthy();
  });

  it('excludes tasks from other notes', () => {
    const otherNoteTask: Task = {
      id: '3',
      noteId: 'note-2',
      title: 'Other note task',
      completed: false,
      priority: 'medium',
      dueDate: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    useTasksStore.setState({ tasks: [...mockTasks, otherNoteTask] });
    render(<TaskList noteId="note-1" />);
    expect(screen.queryByDisplayValue('Other note task')).toBeNull();
  });

  it('shows empty message when no tasks', () => {
    render(<TaskList noteId="note-1" />);
    expect(screen.getByText(/nenhuma tarefa/i)).toBeTruthy();
  });

  it('adds a new task when clicking add button', () => {
    render(<TaskList noteId="note-1" />);
    fireEvent.click(screen.getByRole('button', { name: /adicionar tarefa/i }));
    const input = screen.getByPlaceholderText('Nome da tarefa');
    fireEvent.change(input, { target: { value: 'New task' } });
    fireEvent.click(screen.getByRole('button', { name: /adicionar/i }));
    expect(useTasksStore.getState().tasks.length).toBe(1);
  });
});
