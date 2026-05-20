import styles from './ArchiveView.module.css';
import type { Note, Category } from '../types';
import { NoteList } from './NoteList';

interface ArchiveViewProps {
  notes: Note[];
  categories: Category[];
  onEditNote: (note: Note) => void;
  onUnarchiveNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onBack: () => void;
}

export function ArchiveView({
  notes,
  categories,
  onEditNote,
  onUnarchiveNote,
  onDeleteNote,
  onBack,
}: ArchiveViewProps) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={onBack}>
          ← Voltar
        </button>
        <h2>Notas Arquivadas</h2>
      </div>
      <NoteList
        notes={notes}
        categories={categories}
        onEditNote={onEditNote}
        onArchiveNote={() => {}}
        onUnarchiveNote={onUnarchiveNote}
        onDeleteNote={onDeleteNote}
      />
    </div>
  );
}
