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
