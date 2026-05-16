import { useState, useCallback, useEffect } from 'react';
import { useNotesStore } from './stores/notesStore';
import { useCategoriesStore } from './stores/categoriesStore';
import { useTasksStore } from './stores/tasksStore';
import type { Note } from './types';
import { Sidebar } from './components/Sidebar';
import { NoteList } from './components/NoteList';
import { NoteEditor } from './components/NoteEditor';
import { CategoryManager } from './components/CategoryManager';
import { ArchiveView } from './components/ArchiveView';
import { ThemeToggle } from './components/ThemeToggle';
import styles from './App.module.css';

type View = 'main' | 'archive';

function App() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<View>('main');
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);

  const seedDefaults = useCategoriesStore((s) => s.seedDefaults);

  useEffect(() => {
    seedDefaults();
  }, [seedDefaults]);

  const allCategories = useCategoriesStore((s) => s.categories);
  const notes = useNotesStore((s) => s.notes);
  const archivedNotes = notes.filter((n) => n.archived);

  useEffect(() => {
    try {
      const item = localStorage.getItem('sp-tasks');
      const initialTasks = item ? JSON.parse(item) : [];
      useTasksStore.setState({ tasks: initialTasks });
    } catch {
      useTasksStore.setState({ tasks: [] });
    }
  }, []);

  useEffect(() => {
    const unsub = useTasksStore.subscribe((state) => {
      try {
        localStorage.setItem('sp-tasks', JSON.stringify(state.tasks));
      } catch (e) {
        console.error('Failed to save tasks to localStorage:', e);
      }
    });
    return unsub;
  }, []);

  const filteredNotes = (() => {
    if (searchQuery) {
      const lower = searchQuery.toLowerCase();
      return notes.filter(
        (n) => !n.archived && (n.title.toLowerCase().includes(lower) || n.content.toLowerCase().includes(lower))
      );
    }
    if (activeCategory) {
      return notes.filter((n) => !n.archived && n.categoryId === activeCategory);
    }
    return notes.filter((n) => !n.archived);
  })();

  const handleSaveNote = useCallback((note: Note) => {
    const store = useNotesStore.getState();
    const existing = store.notes.find((n) => n.id === note.id);
    if (existing) {
      store.updateNote(note.id, note);
    } else {
      store.addNote(note);
    }
    setShowEditor(false);
    setEditingNote(null);
  }, []);

  const handleDeleteNote = useCallback((id: string) => {
    useTasksStore.getState().deleteByNoteId(id);
    useNotesStore.getState().deleteNote(id);
  }, []);

  const handleArchiveNote = useCallback((id: string) => {
    useNotesStore.getState().archiveNote(id);
  }, []);

  const handleUnarchiveNote = useCallback((id: string) => {
    useNotesStore.getState().unarchiveNote(id);
  }, []);

  const handleEditNote = useCallback((note: Note) => {
    setEditingNote(note);
    setShowEditor(true);
  }, []);

  const handleOpenNewNote = useCallback(() => {
    setEditingNote(null);
    setShowEditor(true);
  }, []);

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.logo}>SP Notes</h1>
        <input
          type="text"
          placeholder="Buscar notas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
        <ThemeToggle />
      </header>
      <div className={styles.layout}>
        {view === 'main' && (
          <>
            <Sidebar
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              onOpenCategoryManager={() => setShowCategoryManager(true)}
              onOpenArchive={() => setView('archive')}
            />
            <main className={styles.main}>
              <div className={styles.mainHeader}>
                <h2>
                  {activeCategory
                    ? allCategories.find((c) => c.id === activeCategory)?.name || 'Notas'
                    : 'Todas as notas'}
                </h2>
                <button className={styles.newNoteBtn} onClick={handleOpenNewNote}>
                  + Nova Nota
                </button>
              </div>
              <NoteList
                notes={filteredNotes}
                categories={allCategories}
                onEditNote={handleEditNote}
                onArchiveNote={handleArchiveNote}
                onUnarchiveNote={handleUnarchiveNote}
                onDeleteNote={handleDeleteNote}
              />
            </main>
          </>
        )}
        {view === 'archive' && (
          <ArchiveView
            notes={archivedNotes}
            categories={allCategories}
            onEditNote={handleEditNote}
            onUnarchiveNote={handleUnarchiveNote}
            onDeleteNote={handleDeleteNote}
            onBack={() => setView('main')}
          />
        )}
      </div>
      {showEditor && (
        <NoteEditor
          note={editingNote}
          categories={allCategories}
          onSave={handleSaveNote}
          onClose={() => {
            setShowEditor(false);
            setEditingNote(null);
          }}
        />
      )}
      {showCategoryManager && (
        <CategoryManager onClose={() => setShowCategoryManager(false)} />
      )}
    </div>
  );
}

export default App;
