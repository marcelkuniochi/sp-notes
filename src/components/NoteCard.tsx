import { MoreHorizontal, Pencil, Archive, ArchiveRestore, Trash2 } from 'lucide-react';
import styles from './NoteCard.module.css';
import type { Note, Category } from '../types';
import { formatDate } from '../utils/formatDate';

interface NoteCardProps {
  note: Note;
  category?: Category;
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
}

export function NoteCard({ note, category, onEdit, onArchive, onDelete }: NoteCardProps) {
  const displayTitle = note.title || 'Sem título';
  const preview = note.content.length > 120 ? note.content.slice(0, 120) + '...' : note.content;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>{displayTitle}</h3>
        <div className={styles.dropdown}>
          <button className={styles.menuBtn} aria-label="Opções">
            <MoreHorizontal size={16} />
          </button>
          <div className={styles.menu}>
            <button onClick={onEdit}>
              <Pencil size={14} />
              Editar
            </button>
            <button onClick={onArchive}>
              {note.archived ? <ArchiveRestore size={14} /> : <Archive size={14} />}
              {note.archived ? 'Desarquivar' : 'Arquivar'}
            </button>
            <button onClick={onDelete}>
              <Trash2 size={14} />
              Excluir
            </button>
          </div>
        </div>
      </div>
      <p className={styles.preview}>{preview || 'Sem conteúdo'}</p>
      <div className={styles.footer}>
        {category && (
          <span className={styles.categoryBadge} style={{ backgroundColor: category.color }}>
            {category.name}
          </span>
        )}
        <time className={styles.date}>{formatDate(note.updatedAt)}</time>
      </div>
    </div>
  );
}
