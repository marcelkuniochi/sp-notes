import styles from './NoteList.module.css';
import type { Note, Category } from '../types';
import { NoteCard } from './NoteCard';

interface NoteListProps {
  notes: Note[];
  categories: Category[];
  onEditNote: (note: Note) => void;
  onArchiveNote: (id: string) => void;
  onUnarchiveNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
}

export function NoteList({
  notes,
  categories,
  onEditNote,
  onArchiveNote,
  onUnarchiveNote,
  onDeleteNote,
}: NoteListProps) {
  const getCategory = (categoryId: string) =>
    categories.find((c) => c.id === categoryId);

  if (notes.length === 0) {
    return <p className={styles.empty}>Nenhuma nota encontrada</p>;
  }

  return (
    <div className={styles.grid}>
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          category={getCategory(note.categoryId)}
          onEdit={() => onEditNote(note)}
          onArchive={() => (note.archived ? onUnarchiveNote(note.id) : onArchiveNote(note.id))}
          onDelete={() => onDeleteNote(note.id)}
        />
      ))}
    </div>
  );
}
