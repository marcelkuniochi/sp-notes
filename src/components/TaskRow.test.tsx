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
    expect(title.className).toMatch(/completed/);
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
