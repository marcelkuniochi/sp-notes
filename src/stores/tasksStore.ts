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
