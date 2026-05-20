import { describe, it, expect, beforeEach } from 'vitest';
import { useCategoriesStore } from './categoriesStore';

describe('categoriesStore', () => {
  beforeEach(() => {
    useCategoriesStore.setState({ categories: [], initialized: false });
  });

  it('starts with empty categories', () => {
    const state = useCategoriesStore.getState();
    expect(state.categories).toEqual([]);
  });

  it('seeds default categories', () => {
    useCategoriesStore.getState().seedDefaults();
    const { categories } = useCategoriesStore.getState();
    expect(categories.length).toBe(4);
    expect(categories.every((c) => c.isDefault)).toBe(true);
  });

  it('does not seed defaults if already initialized', () => {
    useCategoriesStore.setState({ initialized: true });
    useCategoriesStore.getState().seedDefaults();
    expect(useCategoriesStore.getState().categories).toEqual([]);
  });

  it('adds a new category', () => {
    useCategoriesStore.getState().addCategory({
      name: 'Test',
      color: '#ff0000',
      isDefault: false,
    });
    const { categories } = useCategoriesStore.getState();
    expect(categories.length).toBe(1);
    expect(categories[0].name).toBe('Test');
    expect(categories[0].id).toBeTruthy();
  });

  it('updates a category', () => {
    useCategoriesStore.getState().addCategory({
      name: 'Old',
      color: '#ff0000',
      isDefault: false,
    });
    const id = useCategoriesStore.getState().categories[0].id;
    useCategoriesStore.getState().updateCategory(id, { name: 'New' });
    expect(useCategoriesStore.getState().categories[0].name).toBe('New');
  });

  it('deletes a non-default category', () => {
    useCategoriesStore.getState().addCategory({
      name: 'ToDelete',
      color: '#ff0000',
      isDefault: false,
    });
    const id = useCategoriesStore.getState().categories[0].id;
    useCategoriesStore.getState().deleteCategory(id);
    expect(useCategoriesStore.getState().categories).toEqual([]);
  });

  it('does not delete a default category', () => {
    useCategoriesStore.getState().seedDefaults();
    const defaultCat = useCategoriesStore.getState().categories[0];
    useCategoriesStore.getState().deleteCategory(defaultCat.id);
    expect(useCategoriesStore.getState().categories.length).toBe(4);
  });
});
