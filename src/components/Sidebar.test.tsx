import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Sidebar } from './Sidebar';
import { useCategoriesStore } from '../stores/categoriesStore';

beforeEach(() => {
  useCategoriesStore.setState({ categories: [], initialized: false });
});

describe('Sidebar', () => {
  it('renders category names', () => {
    useCategoriesStore.getState().seedDefaults();
    render(
      <Sidebar
        activeCategory={null}
        onSelectCategory={() => {}}
        onOpenCategoryManager={() => {}}
        onOpenArchive={() => {}}
      />
    );
    expect(screen.getByText('Pessoal')).toBeTruthy();
    expect(screen.getByText('Trabalho')).toBeTruthy();
  });

  it('renders "Todas as notas" option', () => {
    render(
      <Sidebar
        activeCategory={null}
        onSelectCategory={() => {}}
        onOpenCategoryManager={() => {}}
        onOpenArchive={() => {}}
      />
    );
    expect(screen.getByText('Todas as notas')).toBeTruthy();
  });

  it('renders action buttons', () => {
    render(
      <Sidebar
        activeCategory={null}
        onSelectCategory={() => {}}
        onOpenCategoryManager={() => {}}
        onOpenArchive={() => {}}
      />
    );
    expect(screen.getByText('+ Nova Categoria')).toBeTruthy();
    expect(screen.getByText('Arquivadas')).toBeTruthy();
  });
});
