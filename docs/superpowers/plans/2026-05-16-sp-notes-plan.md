# SP Notes - Implementation Plan

## Phase 1: Project Setup
1. Scaffold Vite + React + TypeScript project
2. Install dependencies: Zustand, Vitest, Testing Library, jsdom
3. Configure Vitest in vite.config.ts
4. Create directory structure: types/, stores/, hooks/, components/, utils/, test/

## Phase 2: Foundation
5. Create `src/types/index.ts` — Note and Category interfaces
6. Create `src/utils/generateId.ts` — UUID generation via crypto.randomUUID()
7. Create `src/utils/formatDate.ts` — pt-BR date formatting
8. Create `src/hooks/useLocalStorage.ts` — generic LocalStorage hook with error handling
9. Create `src/test/setup.ts` — Testing Library setup

## Phase 3: State Management
10. Create `src/stores/categoriesStore.ts`
    - Zustand store with categories array
    - Actions: addCategory, updateCategory, deleteCategory
    - seedDefaults() for initial categories (Pessoal, Trabalho, Estudos, Ideias)
    - Guard against deleting default categories
11. Create `src/stores/notesStore.ts`
    - Zustand store with notes array
    - Actions: addNote, updateNote, deleteNote, archiveNote, unarchiveNote
    - Selectors: getByCategory, getArchived, search

## Phase 4: Components
12. Create `src/components/Sidebar.tsx` + CSS module
    - Category list with color dots
    - Active category highlighting
    - Buttons: "+ Nova Categoria", "Arquivadas"
    - Auto-seeds defaults on mount

13. Create `src/components/NoteCard.tsx` + CSS module
    - Title, content preview (120 chars), category badge, date
    - Dropdown menu: Edit, Archive/Unarchive, Delete
    - "Sem título" fallback

14. Create `src/components/NoteList.tsx` + CSS module
    - CSS Grid layout (responsive auto-fill)
    - Empty state message
    - Maps notes to NoteCard components

15. Create `src/components/NoteEditor.tsx` + CSS module
    - Modal with title input, content textarea, category select
    - Validation: blocks save on empty content
    - Create vs Edit mode

16. Create `src/components/CategoryManager.tsx` + CSS module
    - Modal with add form (name + color picker)
    - Editable category list
    - Delete button hidden for defaults

17. Create `src/components/ArchiveView.tsx` + CSS module
    - Back button to return to main view
    - Reuses NoteList with unarchive action

## Phase 5: App Assembly
18. Create `src/App.tsx`
    - Header with logo and search input
    - Layout: Sidebar + Main content
    - View routing: main / archive
    - State: activeCategory, searchQuery, modals
    - Wire all stores and components

19. Create `src/index.css` — global styles
20. Create `src/App.module.css` — app layout styles
21. Remove default Vite template files

## Phase 6: Testing
22. Write `src/utils/generateId.test.ts` — 3 tests
23. Write `src/utils/formatDate.test.ts` — 2 tests
24. Write `src/stores/categoriesStore.test.ts` — 7 tests
25. Write `src/stores/notesStore.test.ts` — 12 tests
26. Write `src/components/NoteCard.test.tsx` — 3 tests
27. Write `src/components/NoteList.test.tsx` — 2 tests
28. Write `src/components/Sidebar.test.tsx` — 3 tests

## Phase 7: Verification
29. Run TypeScript type check (tsc --noEmit) — 0 errors
30. Run ESLint — 0 errors/warnings
31. Run test suite — all passing
32. Run production build — succeeds

## Acceptance Criteria
- [x] All 18 tasks completed
- [x] 32 tests passing across 7 files
- [x] TypeScript compiles with no errors
- [x] ESLint clean
- [x] Production build succeeds
- [x] LocalStorage persistence working
- [x] Default categories seeded
- [x] CRUD operations for notes and categories
- [x] Archive/unarchive flow working
- [x] Search and filter working
- [x] Error handling for all specified scenarios
