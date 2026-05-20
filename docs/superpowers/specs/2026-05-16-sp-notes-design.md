# SP Notes - Design Doc

## Overview

Web app de notas organizado por categorias com suporte a arquivamento. Roda 100% no browser com persistência em LocalStorage.

## Stack

- **Build:** Vite
- **Framework:** React + TypeScript
- **State:** Zustand + persistência LocalStorage
- **Styling:** CSS modules
- **Testing:** Vitest + Testing Library

## Data Models

### Category

```typescript
interface Category {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
}
```

- `isDefault: true` → não pode ser deletada
- Categorias padrão: Pessoal, Trabalho, Estudos, Ideias

### Note

```typescript
interface Note {
  id: string;
  title: string;
  content: string;
  categoryId: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}
```

- `archived: true` → aparece apenas na view de arquivadas
- `categoryId` referencia `Category.id`
- Se categoria for deletada, `categoryId` vazio → "Sem categoria"

## Architecture

### Stores (Zustand)

**notesStore:**
- `notes: Note[]`
- `addNote(note)` / `updateNote(id, data)` / `deleteNote(id)`
- `archiveNote(id)` / `unarchiveNote(id)`
- `getByCategory(categoryId)` / `getArchived()` / `search(query)`

**categoriesStore:**
- `categories: Category[]`
- `addCategory(category)` / `updateCategory(id, data)` / `deleteCategory(id)`
- `seedDefaults()` — inicializa categorias padrão se vazio

### Persistence

Custom hook `useLocalStorage` que:
- Serializa o store para `localStorage` on change
- Desserializa on init
- Fallback para estado vazio se dados corrompidos
- Try/catch com aviso se LocalStorage full

## Project Structure

```
src/
  types/
    index.ts              # Note, Category interfaces
  stores/
    notesStore.ts         # Zustand store para notas
    categoriesStore.ts    # Zustand store para categorias
  hooks/
    useLocalStorage.ts    # persistência
  components/
    Sidebar.tsx           # navegação por categorias
    NoteCard.tsx          # preview de nota
    NoteList.tsx          # grid de notas
    NoteEditor.tsx        # criar/editar nota
    CategoryManager.tsx   # gerenciar categorias
    ArchiveView.tsx       # notas arquivadas
  utils/
    generateId.ts         # ID único
    formatDate.ts         # formatação de data
  App.tsx
  main.tsx
  index.css
```

## UI Layout

```
+------------------------------------------+
|  Header: "SP Notes" | [Buscar]           |
+------------------+-----------------------+
| Sidebar          | Main Content          |
| - Categorias     | - View: Notas Ativas  |
|   - Pessoal      |   - Lista de cards    |
|   - Trabalho     |   - Botão + Nova Nota |
|   - Estudos      |                       |
|   - Ideias       | - View: Arquivadas    |
|   - + Nova Cat.  |   - Lista arquivadas  |
|                  |                       |
| - Link: Arquivadas| - View: Editor       |
+------------------+-----------------------+
```

## User Flows

### Criar nota
1. Clica "+ Nova Nota"
2. Abre NoteEditor (modal)
3. Preenche título, conteúdo, seleciona categoria
4. Salva → aparece na NoteList

### Arquivar nota
1. Clica "..." no NoteCard
2. Seleciona "Arquivar"
3. Nota some da lista ativa, aparece em ArchiveView

### Filtrar por categoria
1. Clica categoria na Sidebar
2. NoteList mostra apenas notas daquela categoria

### Buscar notas
1. Digita no campo de busca no Header
2. Filtra por título/conteúdo em tempo real

### Gerenciar categorias
1. Clica "+ Nova Categoria" na Sidebar
2. Abre CategoryManager
3. Cria/edita/deleta categorias (padrão não deletáveis)

## Error Handling

| Cenário | Comportamento |
|---------|--------------|
| LocalStorage full | Toast de erro, nota em memória com aviso |
| Categoria deletada com notas | Notas ficam "Sem categoria" |
| Dados corrompidos | Fallback estado vazio + aviso |
| Nota sem título | Placeholder "Sem título" |
| Conteúdo vazio | Bloqueia salvamento |
| Busca sem resultados | "Nenhuma nota encontrada" |

## Testing Strategy

- **Unit:** Vitest para stores (CRUD, filtros, archive) e utils
- **Component:** Testing Library para NoteEditor, NoteCard, Sidebar
- **Não inclui E2E** no MVP
