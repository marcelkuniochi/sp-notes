import { useState } from 'react';
import styles from './NoteEditor.module.css';
import type { Note, Category } from '../types';
import { generateId } from '../utils/generateId';
import { TaskList } from './TaskList';

interface NoteEditorProps {
  note?: Note | null;
  categories: Category[];
  onSave: (note: Note) => void;
  onClose: () => void;
}

export function NoteEditor({ note, categories, onSave, onClose }: NoteEditorProps) {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [categoryId, setCategoryId] = useState(note?.categoryId || categories[0]?.id || '');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!content.trim()) {
      setError('O conteúdo não pode estar vazio');
      return;
    }

    const now = new Date().toISOString();
    const noteData: Note = note
      ? { ...note, title, content, categoryId, updatedAt: now }
      : {
          id: generateId(),
          title,
          content,
          categoryId,
          archived: false,
          createdAt: now,
          updatedAt: now,
        };

    onSave(noteData);
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>{note ? 'Editar Nota' : 'Nova Nota'}</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            ×
          </button>
        </div>
        <div className={styles.form}>
          <input
            type="text"
            placeholder="Título (opcional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={styles.titleInput}
          />
          <textarea
            placeholder="Conteúdo da nota..."
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setError('');
            }}
            className={styles.contentInput}
            rows={12}
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={styles.categorySelect}
          >
            {!categoryId && <option value="">Selecione uma categoria</option>}
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {error && <p className={styles.error}>{error}</p>}
          {note && <TaskList noteId={note.id} />}
          <div className={styles.actions}>
            <button className={styles.cancelBtn} onClick={onClose}>
              Cancelar
            </button>
            <button className={styles.saveBtn} onClick={handleSave}>
              Salvar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
