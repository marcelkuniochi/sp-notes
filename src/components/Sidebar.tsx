import styles from './Sidebar.module.css';
import { useCategoriesStore } from '../stores/categoriesStore';

interface SidebarProps {
  activeCategory: string | null;
  onSelectCategory: (id: string | null) => void;
  onOpenCategoryManager: () => void;
  onOpenArchive: () => void;
}

export function Sidebar({
  activeCategory,
  onSelectCategory,
  onOpenCategoryManager,
  onOpenArchive,
}: SidebarProps) {
  const categories = useCategoriesStore((s) => s.categories);

  return (
    <aside className={styles.sidebar}>
      <nav>
        <ul className={styles.categoryList}>
          <li>
            <button
              className={`${styles.categoryBtn} ${!activeCategory ? styles.active : ''}`}
              onClick={() => onSelectCategory(null)}
            >
              Todas as notas
            </button>
          </li>
          {categories.map((category) => (
            <li key={category.id}>
              <button
                className={`${styles.categoryBtn} ${activeCategory === category.id ? styles.active : ''}`}
                onClick={() => onSelectCategory(category.id)}
              >
                <span
                  className={styles.colorDot}
                  style={{ backgroundColor: category.color }}
                />
                {category.name}
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={onOpenCategoryManager}>
            + Nova Categoria
          </button>
          <button className={styles.actionBtn} onClick={onOpenArchive}>
            Arquivadas
          </button>
        </div>
      </nav>
    </aside>
  );
}
