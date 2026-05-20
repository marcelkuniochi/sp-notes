# SP Notes - Specification

## Project Name
SP Notes

## Version
MVP v0.1.0

## Description
Web application for organizing notes by categories with archive support. Runs 100% in the browser with LocalStorage persistence.

## Functional Requirements

### FR-1: Note Management
- **FR-1.1:** Users can create notes with title, content, and category
- **FR-1.2:** Users can edit existing notes
- **FR-1.3:** Users can delete notes
- **FR-1.4:** Notes without title display "Sem título" as placeholder
- **FR-1.5:** Notes with empty content cannot be saved

### FR-2: Category Management
- **FR-2.1:** System initializes with 4 default categories: Pessoal, Trabalho, Estudos, Ideias
- **FR-2.2:** Users can create custom categories with name and color
- **FR-2.3:** Users can edit category name and color
- **FR-2.4:** Default categories cannot be deleted
- **FR-2.5:** Custom categories can be deleted

### FR-3: Archive System
- **FR-3.1:** Users can archive notes
- **FR-3.2:** Archived notes are hidden from active views
- **FR-3.3:** Users can view archived notes in a dedicated ArchiveView
- **FR-3.4:** Users can unarchive notes from ArchiveView

### FR-4: Search & Filter
- **FR-4.1:** Users can search notes by title and content in real-time
- **FR-4.2:** Users can filter notes by category via Sidebar
- **FR-4.3:** Search results exclude archived notes
- **FR-4.4:** Category filter excludes archived notes

### FR-5: Persistence
- **FR-5.1:** All notes persist across browser sessions via LocalStorage
- **FR-5.2:** All categories persist across browser sessions via LocalStorage
- **FR-5.3:** Corrupted data falls back to empty state with warning
- **FR-5.4:** LocalStorage quota exceeded is handled gracefully

## Data Models

### Note
| Field | Type | Description |
|-------|------|-------------|
| id | string | Unique identifier (UUID v4) |
| title | string | Note title (optional, displays "Sem título" if empty) |
| content | string | Note body text (required) |
| categoryId | string | Reference to Category.id |
| archived | boolean | Whether note is archived |
| createdAt | string | ISO 8601 timestamp of creation |
| updatedAt | string | ISO 8601 timestamp of last modification |

### Category
| Field | Type | Description |
|-------|------|-------------|
| id | string | Unique identifier (UUID v4) |
| name | string | Category display name |
| color | string | Hex color code for visual identification |
| isDefault | boolean | Whether category is a system default (undeletable) |

## Non-Functional Requirements

- **NFR-1:** 100% client-side, no server required
- **NFR-2:** TypeScript strict mode
- **NFR-3:** All tests must pass before merge
- **NFR-4:** Zero ESLint errors or warnings
- **NFR-5:** Production build must succeed without errors

## Error Handling

| Scenario | Behavior |
|----------|----------|
| LocalStorage full | Error logged, data kept in memory with warning |
| Category deleted with notes | Notes retain categoryId but display "Sem categoria" |
| Corrupted LocalStorage data | Fallback to empty state + console warning |
| Note without title | Display "Sem título" placeholder |
| Empty content on save | Block save, show error message |
| Search with no results | Display "Nenhuma nota encontrada" |

## Out of Scope (MVP)
- E2E testing
- Rich text editing
- Note sharing/export
- Dark mode
- Mobile responsive design
- Cloud sync
