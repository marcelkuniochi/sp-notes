import { describe, it, expect, beforeEach } from 'vitest';
import { useNotesStore } from './notesStore';
import type { Note } from '../types';

const createNote = (overrides: Partial<Note> = {}): Note => ({
  id: 'test-id-1',
  title: 'Test Note',
  content: 'Test content',
  categoryId: 'cat-1',
  archived: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('notesStore', () => {
  beforeEach(() => {
    useNotesStore.setState({ notes: [] });
  });

  it('starts with empty notes', () => {
    expect(useNotesStore.getState().notes).toEqual([]);
  });

  it('adds a note', () => {
    const note = createNote();
    useNotesStore.getState().addNote(note);
    expect(useNotesStore.getState().notes.length).toBe(1);
  });

  it('updates a note', () => {
    const note = createNote();
    useNotesStore.getState().addNote(note);
    useNotesStore.getState().updateNote(note.id, { title: 'Updated' });
    expect(useNotesStore.getState().notes[0].title).toBe('Updated');
  });

  it('deletes a note', () => {
    const note = createNote();
    useNotesStore.getState().addNote(note);
    useNotesStore.getState().deleteNote(note.id);
    expect(useNotesStore.getState().notes).toEqual([]);
  });

  it('archives a note', () => {
    const note = createNote();
    useNotesStore.getState().addNote(note);
    useNotesStore.getState().archiveNote(note.id);
    expect(useNotesStore.getState().notes[0].archived).toBe(true);
  });

  it('unarchives a note', () => {
    const note = createNote({ archived: true });
    useNotesStore.getState().addNote(note);
    useNotesStore.getState().unarchiveNote(note.id);
    expect(useNotesStore.getState().notes[0].archived).toBe(false);
  });

  it('filters notes by category', () => {
    const note1 = createNote({ id: '1', categoryId: 'cat-1' });
    const note2 = createNote({ id: '2', categoryId: 'cat-2' });
    useNotesStore.getState().addNote(note1);
    useNotesStore.getState().addNote(note2);
    const result = useNotesStore.getState().getByCategory('cat-1');
    expect(result.length).toBe(1);
    expect(result[0].id).toBe('1');
  });

  it('excludes archived notes from getByCategory', () => {
    const note = createNote({ id: '1', categoryId: 'cat-1', archived: true });
    useNotesStore.getState().addNote(note);
    const result = useNotesStore.getState().getByCategory('cat-1');
    expect(result).toEqual([]);
  });

  it('returns archived notes', () => {
    const note1 = createNote({ id: '1', archived: true });
    const note2 = createNote({ id: '2', archived: false });
    useNotesStore.getState().addNote(note1);
    useNotesStore.getState().addNote(note2);
    const result = useNotesStore.getState().getArchived();
    expect(result.length).toBe(1);
    expect(result[0].id).toBe('1');
  });

  it('searches notes by title', () => {
    const note = createNote({ id: '1', title: 'Meeting Notes' });
    useNotesStore.getState().addNote(note);
    const result = useNotesStore.getState().search('meeting');
    expect(result.length).toBe(1);
  });

  it('searches notes by content', () => {
    const note = createNote({ id: '1', content: 'Important project details' });
    useNotesStore.getState().addNote(note);
    const result = useNotesStore.getState().search('project');
    expect(result.length).toBe(1);
  });

  it('excludes archived notes from search', () => {
    const note = createNote({ id: '1', title: 'Hidden', archived: true });
    useNotesStore.getState().addNote(note);
    const result = useNotesStore.getState().search('hidden');
    expect(result).toEqual([]);
  });
});
