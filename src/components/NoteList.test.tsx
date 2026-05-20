import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NoteList } from './NoteList';
import type { Note, Category } from '../types';

const mockNotes: Note[] = [
  {
    id: '1',
    title: 'Note 1',
    content: 'Content 1',
    categoryId: 'cat-1',
    archived: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    title: 'Note 2',
    content: 'Content 2',
    categoryId: 'cat-2',
    archived: false,
    createdAt: '2026-01-02T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
  },
];

const mockCategories: Category[] = [
  { id: 'cat-1', name: 'Category 1', color: '#4A90D9', isDefault: true },
  { id: 'cat-2', name: 'Category 2', color: '#E8913A', isDefault: false },
];

describe('NoteList', () => {
  it('renders all notes', () => {
    render(
      <NoteList
        notes={mockNotes}
        categories={mockCategories}
        onEditNote={() => {}}
        onArchiveNote={() => {}}
        onUnarchiveNote={() => {}}
        onDeleteNote={() => {}}
      />
    );
    expect(screen.getByText('Note 1')).toBeTruthy();
    expect(screen.getByText('Note 2')).toBeTruthy();
  });

  it('shows empty message when no notes', () => {
    render(
      <NoteList
        notes={[]}
        categories={mockCategories}
        onEditNote={() => {}}
        onArchiveNote={() => {}}
        onUnarchiveNote={() => {}}
        onDeleteNote={() => {}}
      />
    );
    expect(screen.getByText('Nenhuma nota encontrada')).toBeTruthy();
  });
});
