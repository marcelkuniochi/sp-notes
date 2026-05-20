import { useState } from 'react';
import styles from './CategoryManager.module.css';
import { useCategoriesStore } from '../stores/categoriesStore';

interface CategoryManagerProps {
  onClose: () => void;
}

const COLORS = ['#4A90D9', '#E8913A', '#7BC67E', '#C67BD9', '#D94A4A', '#D9C64A', '#4AD9C6', '#9A4AD9'];

export function CategoryManager({ onClose }: CategoryManagerProps) {
  const { categories, addCategory, updateCategory, deleteCategory } = useCategoriesStore();
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(COLORS[0]);

  const handleAdd = () => {
    if (!newName.trim()) return;
    addCategory({ name: newName.trim(), color: newColor, isDefault: false });
    setNewName('');
    setNewColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Gerenciar Categorias</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            ×
          </button>
        </div>
        <div className={styles.addForm}>
          <input
            type="text"
            placeholder="Nome da categoria"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className={styles.nameInput}
          />
          <div className={styles.colorPicker}>
            {COLORS.map((color) => (
              <button
                key={color}
                className={`${styles.colorOption} ${newColor === color ? styles.selected : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => setNewColor(color)}
              />
            ))}
          </div>
          <button className={styles.addBtn} onClick={handleAdd}>
            Adicionar
          </button>
        </div>
        <ul className={styles.list}>
          {categories.map((category) => (
            <li key={category.id} className={styles.listItem}>
              <span
                className={styles.colorDot}
                style={{ backgroundColor: category.color }}
              />
              <input
                type="text"
                value={category.name}
                onChange={(e) => updateCategory(category.id, { name: e.target.value })}
                className={styles.editInput}
              />
              {!category.isDefault && (
                <button
                  className={styles.deleteBtn}
                  onClick={() => deleteCategory(category.id)}
                >
                  Excluir
                </button>
              )}
              {category.isDefault && (
                <span className={styles.defaultBadge}>Padrão</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
