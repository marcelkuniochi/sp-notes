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
    expect(screen.getByDisplayValue('Test task')).toBeTruthy();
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
    const title = screen.getByDisplayValue('Test task');
    expect((title as HTMLInputElement).classList.toString()).toMatch(/completed/);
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

  it('calls onUpdate with title when title input changes', () => {
    const onUpdate = vi.fn();
    render(
      <TaskRow
        task={mockTask}
        onToggle={() => {}}
        onUpdate={onUpdate}
        onDelete={() => {}}
      />
    );
    const titleInput = screen.getByDisplayValue('Test task');
    fireEvent.change(titleInput, { target: { value: 'New title' } });
    expect(onUpdate).toHaveBeenCalledWith('1', { title: 'New title' });
  });

  it('calls onUpdate with priority when select changes', () => {
    const onUpdate = vi.fn();
    render(
      <TaskRow
        task={mockTask}
        onToggle={() => {}}
        onUpdate={onUpdate}
        onDelete={() => {}}
      />
    );
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'high' } });
    expect(onUpdate).toHaveBeenCalledWith('1', { priority: 'high' });
  });

  it('calls onUpdate with dueDate when date input changes', () => {
    const onUpdate = vi.fn();
    const { container } = render(
      <TaskRow
        task={mockTask}
        onToggle={() => {}}
        onUpdate={onUpdate}
        onDelete={() => {}}
      />
    );
    const dateInput = container.querySelector('input[type="date"]');
    fireEvent.change(dateInput!, { target: { value: '2026-06-01' } });
    expect(onUpdate).toHaveBeenCalledWith('1', { dueDate: '2026-06-01' });
  });

  it('shows overdue badge for incomplete task with past due date', () => {
    const overdueTask = { ...mockTask, dueDate: '2020-01-01T00:00:00.000Z' };
    render(
      <TaskRow
        task={overdueTask}
        onToggle={() => {}}
        onUpdate={() => {}}
        onDelete={() => {}}
      />
    );
    expect(screen.getByText('Atrasada')).toBeTruthy();
  });

  it('does not show overdue badge for completed task with past due date', () => {
    const completedOverdue = { ...mockTask, dueDate: '2020-01-01T00:00:00.000Z', completed: true };
    render(
      <TaskRow
        task={completedOverdue}
        onToggle={() => {}}
        onUpdate={() => {}}
        onDelete={() => {}}
      />
    );
    expect(screen.queryByText('Atrasada')).toBeNull();
  });
});
