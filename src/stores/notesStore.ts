import { create } from 'zustand';
import type { Note } from '../types';

interface NotesState {
  notes: Note[];
  addNote: (note: Note) => void;
  updateNote: (id: string, data: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  archiveNote: (id: string) => void;
  unarchiveNote: (id: string) => void;
  getByCategory: (categoryId: string) => Note[];
  getArchived: () => Note[];
  search: (query: string) => Note[];
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],

  addNote: (note) => {
    set((state) => ({ notes: [...state.notes, note] }));
  },

  updateNote: (id, data) => {
    set((state) => ({
      notes: state.notes.map((note) =>
        note.id === id ? { ...note, ...data, updatedAt: new Date().toISOString() } : note
      ),
    }));
  },

  deleteNote: (id) => {
    set((state) => ({
      notes: state.notes.filter((note) => note.id !== id),
    }));
  },

  archiveNote: (id) => {
    set((state) => ({
      notes: state.notes.map((note) =>
        note.id === id ? { ...note, archived: true, updatedAt: new Date().toISOString() } : note
      ),
    }));
  },

  unarchiveNote: (id) => {
    set((state) => ({
      notes: state.notes.map((note) =>
        note.id === id ? { ...note, archived: false, updatedAt: new Date().toISOString() } : note
      ),
    }));
  },

  getByCategory: (categoryId) => {
    return get().notes.filter(
      (note) => !note.archived && note.categoryId === categoryId
    );
  },

  getArchived: () => {
    return get().notes.filter((note) => note.archived);
  },

  search: (query) => {
    const lowerQuery = query.toLowerCase();
    return get().notes.filter(
      (note) =>
        !note.archived &&
        (note.title.toLowerCase().includes(lowerQuery) ||
          note.content.toLowerCase().includes(lowerQuery))
    );
  },
}));
