export interface Category {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  categoryId: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  noteId: string;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}
