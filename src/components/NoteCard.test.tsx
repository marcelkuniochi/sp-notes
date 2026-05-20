import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NoteCard } from './NoteCard';
import type { Note, Category } from '../types';

const mockNote: Note = {
  id: '1',
  title: 'Test Note',
  content: 'This is test content for the note',
  categoryId: 'cat-1',
  archived: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const mockCategory: Category = {
  id: 'cat-1',
  name: 'Test Category',
  color: '#4A90D9',
  isDefault: false,
};

describe('NoteCard', () => {
  it('renders the note title', () => {
    render(
      <NoteCard
        note={mockNote}
        category={mockCategory}
        onEdit={() => {}}
        onArchive={() => {}}
        onDelete={() => {}}
      />
    );
    expect(screen.getByText('Test Note')).toBeTruthy();
  });

  it('renders "Sem título" when title is empty', () => {
    const noteWithoutTitle = { ...mockNote, title: '' };
    render(
      <NoteCard
        note={noteWithoutTitle}
        category={mockCategory}
        onEdit={() => {}}
        onArchive={() => {}}
        onDelete={() => {}}
      />
    );
    expect(screen.getByText('Sem título')).toBeTruthy();
  });

  it('renders the category badge', () => {
    render(
      <NoteCard
        note={mockNote}
        category={mockCategory}
        onEdit={() => {}}
        onArchive={() => {}}
        onDelete={() => {}}
      />
    );
    expect(screen.getByText('Test Category')).toBeTruthy();
  });
});
