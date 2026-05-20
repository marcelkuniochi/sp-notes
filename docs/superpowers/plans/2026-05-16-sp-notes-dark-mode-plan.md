# Dark Mode & Visual Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add dark mode with manual toggle and modernize the visual design across the entire app with CSS variables, Inter font, Lucide icons, rounded borders, smooth transitions, and softer shadows.

**Architecture:** CSS custom properties on `:root` and `[data-theme="dark"]` define all colors. A `useTheme` hook manages theme state with localStorage persistence. A `ThemeToggle` component in the header switches themes. All component CSS modules reference CSS variables instead of hardcoded colors. Lucide React provides modern icons.

**Tech Stack:** React, TypeScript, CSS Modules, Zustand, Lucide React, Vitest, Testing Library

---

### Task 1: Install Dependencies + Add Inter Font

**Files:**
- Modify: `index.html` — add Google Fonts link for Inter
- Modify: `package.json` — add lucide-react dependency

- [ ] **Step 1: Install lucide-react**

Run: `npm install lucide-react`
Expected: Package installed successfully

- [ ] **Step 2: Add Inter font to index.html**

Read the current `index.html` and add the Google Fonts link inside `<head>`:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <title>SP Notes</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 3: Commit**

```bash
git add index.html package.json package-lock.json
git commit -m "chore: add lucide-react and Inter font"
```

---

### Task 2: Create useTheme Hook with Tests

**Files:**
- Create: `src/hooks/useTheme.ts`
- Create: `src/hooks/useTheme.test.ts`

- [ ] **Step 1: Write failing tests for useTheme**

Create `src/hooks/useTheme.test.ts`:

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from './useTheme';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('useTheme', () => {
  it('defaults to light theme', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
  });

  it('reads theme from localStorage', () => {
    localStorage.setItem('sp-theme', 'dark');
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('dark');
  });

  it('toggles from light to dark', () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('toggles from dark to light', () => {
    localStorage.setItem('sp-theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
    const { result } = renderHook(() => useTheme());
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();
  });

  it('persists theme to localStorage on toggle', () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.toggleTheme());
    expect(localStorage.getItem('sp-theme')).toBe('dark');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/hooks/useTheme.test.ts`
Expected: FAIL — `useTheme` module not found

- [ ] **Step 3: Create useTheme implementation**

Create `src/hooks/useTheme.ts`:

```typescript
import { useState, useEffect, useCallback } from 'react';

type Theme = 'light' | 'dark';

function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem('sp-theme');
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // localStorage unavailable
  }
  return 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('sp-theme', theme);
    } catch {
      // localStorage full or unavailable
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  return { theme, toggleTheme };
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- src/hooks/useTheme.test.ts`
Expected: All 5 tests pass

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useTheme.ts src/hooks/useTheme.test.ts
git commit -m "feat: create useTheme hook with localStorage persistence"
```

---

### Task 3: Create ThemeToggle Component with Tests

**Files:**
- Create: `src/components/ThemeToggle.tsx`
- Create: `src/components/ThemeToggle.module.css`
- Create: `src/components/ThemeToggle.test.tsx`

- [ ] **Step 1: Write failing tests for ThemeToggle**

Create `src/components/ThemeToggle.test.tsx`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeToggle } from './ThemeToggle';
import * as useThemeModule from '../hooks/useTheme';

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('ThemeToggle', () => {
  it('renders sun icon when theme is dark', () => {
    vi.spyOn(useThemeModule, 'useTheme').mockReturnValue({
      theme: 'dark',
      toggleTheme: vi.fn(),
    });
    render(<ThemeToggle />);
    expect(screen.getByRole('button', { name: /ativar modo claro/i })).toBeTruthy();
  });

  it('renders moon icon when theme is light', () => {
    vi.spyOn(useThemeModule, 'useTheme').mockReturnValue({
      theme: 'light',
      toggleTheme: vi.fn(),
    });
    render(<ThemeToggle />);
    expect(screen.getByRole('button', { name: /ativar modo escuro/i })).toBeTruthy();
  });

  it('calls toggleTheme when clicked', () => {
    const toggleTheme = vi.fn();
    vi.spyOn(useThemeModule, 'useTheme').mockReturnValue({
      theme: 'light',
      toggleTheme,
    });
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole('button'));
    expect(toggleTheme).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/components/ThemeToggle.test.tsx`
Expected: FAIL — `ThemeToggle` module not found

- [ ] **Step 3: Create ThemeToggle component**

Create `src/components/ThemeToggle.tsx`:

```typescript
import { Sun, Moon } from 'lucide-react';
import styles from './ThemeToggle.module.css';
import { useTheme } from '../hooks/useTheme';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      className={styles.toggleBtn}
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
    >
      {theme === 'dark' ? (
        <Sun size={18} strokeWidth={2} />
      ) : (
        <Moon size={18} strokeWidth={2} />
      )}
    </button>
  );
}
```

- [ ] **Step 4: Create ThemeToggle styles**

Create `src/components/ThemeToggle.module.css`:

```css
.toggleBtn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  color: var(--text-secondary);
  transition: background-color 0.2s ease, color 0.2s ease;
}

.toggleBtn:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- src/components/ThemeToggle.test.tsx`
Expected: All 3 tests pass

- [ ] **Step 6: Commit**

```bash
git add src/components/ThemeToggle.tsx src/components/ThemeToggle.module.css src/components/ThemeToggle.test.tsx
git commit -m "feat: create ThemeToggle component with Sun/Moon icons"
```

---

### Task 4: Update index.css with CSS Variables and Global Styles

**Files:**
- Modify: `src/index.css` — replace with CSS variables, Inter font, transitions

- [ ] **Step 1: Replace index.css content**

Replace the entire file content of `src/index.css`:

```css
* {
  box-sizing: border-box;
}

:root {
  --bg-primary: #fafafa;
  --bg-secondary: #ffffff;
  --bg-tertiary: #f5f5f5;
  --text-primary: #111111;
  --text-secondary: #666666;
  --text-tertiary: #999999;
  --border: #e5e5e5;
  --accent: #6366f1;
  --accent-hover: #4f46e5;
  --accent-bg: rgba(99, 102, 241, 0.1);
  --card-bg: #ffffff;
  --card-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  --card-shadow-hover: 0 4px 12px rgba(0, 0, 0, 0.1);
  --modal-overlay: rgba(0, 0, 0, 0.4);
  --danger: #ef4444;
  --danger-bg: rgba(239, 68, 68, 0.1);
  --success: #10b981;
  --warning: #f59e0b;
}

[data-theme="dark"] {
  --bg-primary: #0f0f0f;
  --bg-secondary: #1a1a1a;
  --bg-tertiary: #27272a;
  --text-primary: #e4e4e7;
  --text-secondary: #a1a1aa;
  --text-tertiary: #71717a;
  --border: #2a2a2e;
  --accent: #818cf8;
  --accent-hover: #6366f1;
  --accent-bg: rgba(129, 140, 248, 0.15);
  --card-bg: #1e1e20;
  --card-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  --card-shadow-hover: 0 4px 12px rgba(0, 0, 0, 0.5);
  --modal-overlay: rgba(0, 0, 0, 0.6);
  --danger: #f87171;
  --danger-bg: rgba(248, 113, 113, 0.15);
  --success: #34d399;
  --warning: #fbbf24;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

body {
  margin: 0;
  font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: background-color 0.2s ease, color 0.2s ease;
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc -b --noEmit`
Expected: No errors

- [ ] **Step 3: Run all tests**

Run: `npm test`
Expected: All tests pass

- [ ] **Step 4: Commit**

```bash
git add src/index.css
git commit -m "feat: add CSS variables for light/dark themes and Inter font"
```

---

### Task 5: Update App.module.css and App.tsx

**Files:**
- Modify: `src/App.module.css` — use CSS variables, add theme toggle area
- Modify: `src/App.tsx` — import and render ThemeToggle, use useTheme hook

- [ ] **Step 1: Update App.module.css**

Replace the entire file content:

```css
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 24px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 50;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.logo {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: var(--accent);
  white-space: nowrap;
  transition: color 0.2s ease;
}

.searchInput {
  flex: 1;
  max-width: 400px;
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  background: var(--bg-tertiary);
  color: var(--text-primary);
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.searchInput::placeholder {
  color: var(--text-tertiary);
}

.searchInput:focus {
  border-color: var(--accent);
}

.layout {
  display: flex;
  flex: 1;
}

.main {
  flex: 1;
  min-width: 0;
}

.mainHeader {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px 0;
}

.mainHeader h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  transition: color 0.2s ease;
}

.newNoteBtn {
  padding: 8px 16px;
  border: none;
  background: var(--accent);
  color: #fff;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s ease;
}

.newNoteBtn:hover {
  background: var(--accent-hover);
}
```

- [ ] **Step 2: Update App.tsx**

Add the ThemeToggle import and render it in the header.

Add to imports (after line 10):
```typescript
import { ThemeToggle } from './components/ThemeToggle';
```

Add to the header JSX (after the search input, before closing `</header>`):
```tsx
<ThemeToggle />
```

The header section should look like:
```tsx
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
```

- [ ] **Step 3: Verify TypeScript compiles**

Run: `npx tsc -b --noEmit`
Expected: No errors

- [ ] **Step 4: Run all tests**

Run: `npm test`
Expected: All tests pass

- [ ] **Step 5: Commit**

```bash
git add src/App.module.css src/App.tsx
git commit -m "feat: integrate ThemeToggle into header and update App styles"
```

---

### Task 6: Update All Component CSS Modules

**Files:**
- Modify: `src/components/Sidebar.module.css`
- Modify: `src/components/NoteCard.module.css`
- Modify: `src/components/NoteEditor.module.css`
- Modify: `src/components/CategoryManager.module.css`
- Modify: `src/components/ArchiveView.module.css`
- Modify: `src/components/TaskRow.module.css`
- Modify: `src/components/TaskList.module.css`

- [ ] **Step 1: Update Sidebar.module.css**

Replace entire file:

```css
.sidebar {
  width: 240px;
  background: var(--bg-tertiary);
  border-right: 1px solid var(--border);
  padding: 16px 0;
  display: flex;
  flex-direction: column;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.categoryList {
  list-style: none;
  padding: 0;
  margin: 0 0 16px;
}

.categoryList li {
  margin: 0;
}

.categoryBtn {
  width: 100%;
  padding: 10px 16px;
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
  font-size: 14px;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.15s ease, color 0.15s ease;
  border-radius: 8px;
  margin: 0 8px;
}

.categoryBtn:hover {
  background: var(--bg-secondary);
}

.categoryBtn.active {
  background: var(--accent-bg);
  color: var(--accent);
  font-weight: 500;
}

.colorDot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}

.actions {
  padding: 0 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: auto;
}

.actionBtn {
  padding: 8px 12px;
  border: 1px solid var(--border);
  background: var(--bg-secondary);
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  color: var(--text-secondary);
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.actionBtn:hover {
  background: var(--bg-tertiary);
}
```

- [ ] **Step 2: Update NoteCard.module.css**

Replace entire file:

```css
.card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: box-shadow 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;
}

.card:hover {
  box-shadow: var(--card-shadow-hover);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  flex: 1;
  transition: color 0.2s ease;
}

.dropdown {
  position: relative;
}

.menuBtn {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 16px;
  padding: 4px 8px;
  color: var(--text-tertiary);
  border-radius: 6px;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.menuBtn:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.menu {
  display: none;
  position: absolute;
  right: 0;
  top: 100%;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  box-shadow: var(--card-shadow-hover);
  z-index: 10;
  min-width: 140px;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.dropdown:hover .menu {
  display: block;
}

.menu button {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 12px;
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
  font-size: 13px;
  color: var(--text-primary);
  transition: background-color 0.15s ease;
}

.menu button:hover {
  background: var(--bg-tertiary);
}

.preview {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
  flex: 1;
  transition: color 0.2s ease;
}

.footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.categoryBadge {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
  color: #fff;
  font-weight: 500;
}

.date {
  font-size: 11px;
  color: var(--text-tertiary);
  transition: color 0.2s ease;
}
```

- [ ] **Step 3: Update NoteEditor.module.css**

Replace entire file:

```css
.overlay {
  position: fixed;
  inset: 0;
  background: var(--modal-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  transition: background-color 0.2s ease;
}

.modal {
  background: var(--card-bg);
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: var(--card-shadow-hover);
  transition: background-color 0.2s ease;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
  transition: border-color 0.2s ease;
}

.header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  transition: color 0.2s ease;
}

.closeBtn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-tertiary);
  padding: 4px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.closeBtn:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.form {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
}

.titleInput {
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  background: var(--bg-tertiary);
  color: var(--text-primary);
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.titleInput:focus {
  outline: none;
  border-color: var(--accent);
}

.contentInput {
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  font-family: inherit;
  background: var(--bg-tertiary);
  color: var(--text-primary);
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.contentInput:focus {
  outline: none;
  border-color: var(--accent);
}

.categorySelect {
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 14px;
  background: var(--bg-tertiary);
  color: var(--text-primary);
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.error {
  color: var(--danger);
  font-size: 13px;
  margin: 0;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
}

.cancelBtn {
  padding: 8px 16px;
  border: 1px solid var(--border);
  background: var(--bg-secondary);
  color: var(--text-primary);
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.cancelBtn:hover {
  background: var(--bg-tertiary);
}

.saveBtn {
  padding: 8px 20px;
  border: none;
  background: var(--accent);
  color: #fff;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s ease;
}

.saveBtn:hover {
  background: var(--accent-hover);
}
```

- [ ] **Step 4: Update CategoryManager.module.css**

Replace entire file:

```css
.overlay {
  position: fixed;
  inset: 0;
  background: var(--modal-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  transition: background-color 0.2s ease;
}

.modal {
  background: var(--card-bg);
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: var(--card-shadow-hover);
  transition: background-color 0.2s ease;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
  transition: border-color 0.2s ease;
}

.header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  transition: color 0.2s ease;
}

.closeBtn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-tertiary);
  padding: 4px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.closeBtn:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.addForm {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: border-color 0.2s ease;
}

.nameInput {
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 14px;
  background: var(--bg-tertiary);
  color: var(--text-primary);
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.nameInput:focus {
  outline: none;
  border-color: var(--accent);
}

.colorPicker {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.colorOption {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  padding: 0;
  transition: transform 0.15s ease;
}

.colorOption.selected {
  border-color: var(--accent);
  transform: scale(1.15);
}

.addBtn {
  padding: 8px 16px;
  border: none;
  background: var(--accent);
  color: #fff;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  align-self: flex-start;
  transition: background-color 0.2s ease;
}

.addBtn:hover {
  background: var(--accent-hover);
}

.list {
  list-style: none;
  padding: 12px 20px;
  margin: 0;
  overflow-y: auto;
}

.listItem {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border);
  transition: border-color 0.2s ease;
}

.colorDot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}

.editInput {
  flex: 1;
  padding: 6px 8px;
  border: 1px solid transparent;
  border-radius: 6px;
  font-size: 14px;
  background: transparent;
  color: var(--text-primary);
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.editInput:focus {
  border-color: var(--accent);
  outline: none;
  background: var(--bg-tertiary);
}

.deleteBtn {
  padding: 4px 10px;
  border: 1px solid var(--danger);
  background: transparent;
  color: var(--danger);
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.deleteBtn:hover {
  background: var(--danger);
  color: #fff;
}

.defaultBadge {
  font-size: 11px;
  color: var(--text-tertiary);
  background: var(--bg-tertiary);
  padding: 2px 8px;
  border-radius: 10px;
  transition: background-color 0.2s ease, color 0.2s ease;
}
```

- [ ] **Step 5: Update ArchiveView.module.css**

Replace entire file:

```css
.container {
  padding: 24px;
}

.header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.backBtn {
  padding: 6px 12px;
  border: 1px solid var(--border);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.backBtn:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  transition: color 0.2s ease;
}
```

- [ ] **Step 6: Update TaskRow.module.css**

Replace entire file:

```css
.row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
}

.checkbox {
  width: 16px;
  height: 16px;
  cursor: pointer;
  flex-shrink: 0;
  accent-color: var(--accent);
}

.title {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 13px;
  padding: 2px 4px;
  outline: none;
  border-bottom: 1px solid transparent;
  color: var(--text-primary);
  transition: color 0.2s ease;
}

.title:focus {
  border-bottom-color: var(--accent);
}

.completed {
  text-decoration: line-through;
  color: var(--text-tertiary);
}

.prioritySelect {
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 11px;
  padding: 2px 4px;
  background: var(--bg-tertiary);
  color: var(--text-primary);
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.dateInput {
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 11px;
  padding: 2px 4px;
  background: var(--bg-tertiary);
  color: var(--text-primary);
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.dateInput.overdue {
  border-color: var(--danger);
  background: var(--danger-bg);
}

.overdueBadge {
  font-size: 10px;
  color: var(--danger);
  background: var(--danger-bg);
  padding: 1px 6px;
  border-radius: 8px;
  font-weight: 500;
}

.deleteBtn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-tertiary);
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.deleteBtn:hover {
  background: var(--danger-bg);
  color: var(--danger);
}
```

- [ ] **Step 7: Update TaskList.module.css**

Replace entire file:

```css
.container {
  border-top: 1px solid var(--border);
  padding-top: 12px;
  margin-top: 12px;
  transition: border-color 0.2s ease;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.label {
  font-size: 12px;
  font-weight: 600;
  color: var(--accent);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: color 0.2s ease;
}

.addBtn {
  border: none;
  background: transparent;
  color: var(--accent);
  font-size: 12px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.addBtn:hover {
  background: var(--accent-bg);
}

.empty {
  font-size: 12px;
  color: var(--text-tertiary);
  margin: 8px 0;
  transition: color 0.2s ease;
}

.addRow {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 0;
}

.addInput {
  padding: 6px 8px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 13px;
  background: var(--bg-tertiary);
  color: var(--text-primary);
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.addInput:focus {
  border-color: var(--accent);
  outline: none;
}

.error {
  font-size: 11px;
  color: var(--danger);
}

.addActions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}

.cancelBtn {
  padding: 4px 10px;
  border: 1px solid var(--border);
  background: var(--bg-secondary);
  color: var(--text-primary);
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.cancelBtn:hover {
  background: var(--bg-tertiary);
}

.saveBtn {
  padding: 4px 10px;
  border: none;
  background: var(--accent);
  color: #fff;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  transition: background-color 0.2s ease;
}

.saveBtn:hover {
  background: var(--accent-hover);
}

.completedHeader {
  border-top: 1px solid var(--border);
  margin-top: 8px;
  padding-top: 8px;
  transition: border-color 0.2s ease;
}

.completedLabel {
  font-size: 11px;
  color: var(--text-tertiary);
  font-weight: 500;
  transition: color 0.2s ease;
}
```

- [ ] **Step 8: Verify TypeScript compiles**

Run: `npx tsc -b --noEmit`
Expected: No errors

- [ ] **Step 9: Run all tests**

Run: `npm test`
Expected: All tests pass

- [ ] **Step 10: Commit**

```bash
git add src/components/Sidebar.module.css src/components/NoteCard.module.css src/components/NoteEditor.module.css src/components/CategoryManager.module.css src/components/ArchiveView.module.css src/components/TaskRow.module.css src/components/TaskList.module.css
git commit -m "feat: update all component styles to use CSS variables"
```

---

### Task 7: Update NoteCard with Lucide Icons

**Files:**
- Modify: `src/components/NoteCard.tsx` — replace text with Lucide icons

- [ ] **Step 1: Update NoteCard.tsx**

Replace the entire file content:

```typescript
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
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc -b --noEmit`
Expected: No errors

- [ ] **Step 3: Run all tests**

Run: `npm test`
Expected: All tests pass (NoteCard tests may need minor adjustment for icon rendering)

- [ ] **Step 4: Commit**

```bash
git add src/components/NoteCard.tsx
git commit -m "feat: replace menu text with Lucide icons in NoteCard"
```

---

### Task 8: Final Verification

- [ ] **Step 1: Run full test suite**

Run: `npm test`
Expected: All tests pass

- [ ] **Step 2: Run lint**

Run: `npm run lint`
Expected: No errors or warnings

- [ ] **Step 3: Run type check**

Run: `npx tsc -b --noEmit`
Expected: No errors

- [ ] **Step 4: Run production build**

Run: `npm run build`
Expected: Build succeeds
