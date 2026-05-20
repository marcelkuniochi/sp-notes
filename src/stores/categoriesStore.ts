import { create } from 'zustand';
import type { Category } from '../types';
import { generateId } from '../utils/generateId';

const DEFAULT_CATEGORIES: Category[] = [
  { id: generateId(), name: 'Pessoal', color: '#4A90D9', isDefault: true },
  { id: generateId(), name: 'Trabalho', color: '#E8913A', isDefault: true },
  { id: generateId(), name: 'Estudos', color: '#7BC67E', isDefault: true },
  { id: generateId(), name: 'Ideias', color: '#C67BD9', isDefault: true },
];

interface CategoriesState {
  categories: Category[];
  initialized: boolean;
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, data: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  seedDefaults: () => void;
}

export const useCategoriesStore = create<CategoriesState>((set, get) => ({
  categories: [],
  initialized: false,

  seedDefaults: () => {
    const { categories, initialized } = get();
    if (initialized || categories.length > 0) return;
    set({ categories: DEFAULT_CATEGORIES, initialized: true });
  },

  addCategory: (category) => {
    set((state) => ({
      categories: [...state.categories, { ...category, id: generateId() }],
    }));
  },

  updateCategory: (id, data) => {
    set((state) => ({
      categories: state.categories.map((cat) =>
        cat.id === id ? { ...cat, ...data } : cat
      ),
    }));
  },

  deleteCategory: (id) => {
    const category = get().categories.find((c) => c.id === id);
    if (category?.isDefault) return;
    set((state) => ({
      categories: state.categories.filter((cat) => cat.id !== id),
    }));
  },
}));
