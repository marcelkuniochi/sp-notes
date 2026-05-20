# SP Notes - Dark Mode & Visual Refresh Design

## Overview

Add dark mode with manual toggle and modernize the visual design across the entire app. Includes rounded borders, softer shadows, modern typography, smooth transitions, and Lucide icons.

## Theme System

### CSS Variables

All colors and visual properties defined as CSS custom properties on `:root` (light) and `[data-theme="dark"]`.

**Light theme (default):**
- Backgrounds: `#fafafa`, `#ffffff`, `#f5f5f5`
- Text: `#111111`, `#666666`, `#999999`
- Borders: `#e5e5e5`
- Accent: `#6366f1` (indigo)
- Card shadow: subtle `0 1px 3px rgba(0,0,0,0.06)`

**Dark theme:**
- Backgrounds: `#0f0f0f`, `#1a1a1a`, `#27272a`
- Text: `#e4e4e7`, `#a1a1aa`, `#71717a`
- Borders: `#2a2a2e`
- Accent: `#818cf8` (lighter indigo for dark bg)
- Card shadow: deeper `0 1px 3px rgba(0,0,0,0.3)`

### Theme Toggle

- Button in header with `Sun`/`Moon` icon from Lucide React
- Toggles `data-theme="dark"` on `<html>` element
- Persists preference in localStorage key `sp-theme`
- Falls back to light mode if localStorage unavailable

### Typography

- Font: Inter (loaded from Google Fonts)
- Fallback: `system-ui, -apple-system, sans-serif`
- Weights: 400 (body), 500 (labels), 600 (headings), 700 (logo)

### Transitions

- Global: `transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease`
- Cards: hover shadow transition
- Modals: fade-in overlay, scale-in content
- Respect `prefers-reduced-motion`: disable all transitions if user prefers reduced motion

## Component Updates

### App / Header
- Background: `var(--bg-secondary)`, border-bottom: `var(--border)`
- Logo: `var(--accent)`, font-weight 700
- Search input: `var(--bg-tertiary)` background, `var(--border)` border, `var(--text-tertiary)` placeholder
- New: Theme toggle button (Sun/Moon icon) aligned right

### Sidebar
- Background: `var(--bg-tertiary)`, border-right: `var(--border)`
- Category buttons: border-radius 8px, hover `var(--bg-secondary)`
- Active: `var(--accent-bg)` background, `var(--accent)` text
- Action buttons: subtle border, hover background

### NoteCard
- Background: `var(--card-bg)`, border: `var(--border)`, border-radius 10px
- Hover: `box-shadow: var(--card-shadow-hover)`
- Menu: replaces "..." text with Lucide `MoreHorizontal` icon
- Menu items: `Pencil` (Edit), `Archive`/`ArchiveRestore` (Archive/Unarchive), `Trash2` (Delete)

### NoteEditor
- Overlay: `var(--modal-overlay)`
- Modal: `var(--card-bg)`, border-radius 12px
- Inputs: `var(--bg-tertiary)` background, `var(--border)` border, focus: `var(--accent)` border
- Save button: `var(--accent)` background, hover `var(--accent-hover)`
- Close button: `X` icon from Lucide

### TaskRow / TaskList
- Checkbox: accent color `var(--accent)`
- Priority select: colored text using `var(--danger)`, `var(--warning)`, neutral
- Overdue badge: `var(--danger-bg)` background, `var(--danger)` text
- Add button: `var(--accent)` text, hover `var(--accent-bg)`

### CategoryManager
- Color picker circles: border-radius 50%, selected gets `var(--accent)` ring
- Default badge: `var(--bg-tertiary)` background, `var(--text-tertiary)` text

### ArchiveView
- Back button: `ArrowLeft` icon from Lucide
- Same card styles as NoteList

## New Components

### ThemeToggle
```typescript
interface ThemeToggleProps {}
// Renders Sun or Moon icon based on current theme
// onClick toggles between 'light' and 'dark'
```

### useTheme Hook
```typescript
function useTheme(): {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}
```
- Reads `sp-theme` from localStorage on init
- Falls back to `prefers-color-scheme: dark` if no localStorage value
- `toggleTheme()` switches and persists

## Dependencies

- `lucide-react` — icon library (tree-shakeable, modern)

## Error Handling

| Scenario | Behavior |
|----------|----------|
| localStorage full on theme save | Silently fail, theme stays in memory only |
| Lucide import fails | Buttons show text fallback ("Editar", "Arquivar", "Excluir") |
| prefers-reduced-motion | All CSS transitions disabled |

## Testing Strategy

- **Unit:** `useTheme.test.ts` — toggle, localStorage persistence, prefers-color-scheme fallback
- **Component:** `ThemeToggle.test.tsx` — renders correct icon, toggles on click
- Estimated: ~6 new tests

## Project Structure Changes

```
src/
  hooks/
    useTheme.ts           # NEW: theme management hook
    useTheme.test.ts      # NEW: hook tests
  components/
    ThemeToggle.tsx       # NEW: theme toggle button
    ThemeToggle.module.css # NEW: toggle styles
    ThemeToggle.test.tsx  # NEW: component tests
  index.css               # Modified: CSS variables, Inter font, transitions
  App.tsx                 # Modified: add ThemeToggle, useTheme
  App.module.css          # Modified: use CSS variables
  components/*.module.css # Modified: all component styles use variables
```
