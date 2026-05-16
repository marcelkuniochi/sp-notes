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
    const state = useTasksStore.getState();
    expect(state.tasks.length).toBe(1);
    expect(state.tasks[0]).toEqual(task);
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
    const completedOverdue = createTask({ id: '4', dueDate: '2020-01-01T00:00:00.000Z', completed: true });
    useTasksStore.getState().addTask(overdue);
    useTasksStore.getState().addTask(future);
    useTasksStore.getState().addTask(noDate);
    useTasksStore.getState().addTask(completedOverdue);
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
