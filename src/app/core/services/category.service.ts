import { Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import type { Category } from '../models/document.model';

export type { Category } from '../models/document.model';

export interface CategoryTreeNode extends Category {
  children?: CategoryTreeNode[];
  documentCount?: number;
  expanded?: boolean;
}

export interface CategoryResponse {
  success: boolean;
  data: Category[] | CategoryTreeNode[];
  message?: string;
}

export interface CategoryDetailResponse {
  success: boolean;
  data: Category;
}

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  categories = signal<Category[]>([]);
  categoryTree = signal<CategoryTreeNode[]>([]);
  selectedCategory = signal<Category | null>(null);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  
  // Separate map to track expanded state - this is the key fix
  private expandedStates = new Map<number, boolean>();

  constructor(private api: ApiService) {}

  // Get all categories (flat list)
  getCategories(params?: { search?: string; parentId?: number }): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.api.get<CategoryResponse>('/categories', params).subscribe({
      next: (response) => {
        if (response.success) {
          this.categories.set(response.data as Category[]);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Erreur lors de la récupération des catégories');
        this.loading.set(false);
      }
    });
  }

  // Get categories as tree
  getCategoryTree(): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.api.get<CategoryResponse>('/categories/tree').subscribe({
      next: (response) => {
        if (response.success) {
          // Just set the tree data - don't modify the expanded property
          this.categoryTree.set(response.data as CategoryTreeNode[]);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Erreur lors de la récupération de l\'arborescence');
        this.loading.set(false);
      }
    });
  }

  // Toggle expanded state for a category - now uses separate Map
  toggleExpand(categoryId: number): void {
    const currentState = this.expandedStates.get(categoryId) || false;
    this.expandedStates.set(categoryId, !currentState);
    // Trigger change detection by creating new array reference
    this.categoryTree.set([...this.categoryTree()]);
  }

  // Get current expanded state of a category
  isExpanded(categoryId: number): boolean {
    return this.expandedStates.get(categoryId) || false;
  }

  // Get single category
  getCategoryById(id: number): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.api.get<CategoryDetailResponse>(`/categories/${id}`).subscribe({
      next: (response) => {
        if (response.success) {
          this.selectedCategory.set(response.data);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Erreur lors de la récupération de la catégorie');
        this.loading.set(false);
      }
    });
  }

  // Create category
  createCategory(data: {
    name: string;
    parentId?: number;
    description?: string;
    icon?: string;
    color?: string;
    sortOrder?: number;
  }): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.api.post<CategoryResponse>('/categories', data).subscribe({
      next: (response) => {
        if (response.success) {
          this.getCategoryTree();
          this.getCategories();
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors de la création de la catégorie');
        this.loading.set(false);
      }
    });
  }

  // Update category
  updateCategory(id: number, data: {
    name?: string;
    parentId?: number;
    description?: string;
    icon?: string;
    color?: string;
    sortOrder?: number;
  }): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.api.put<CategoryResponse>(`/categories/${id}`, data).subscribe({
      next: (response) => {
        if (response.success) {
          this.getCategoryTree();
          this.getCategories();
          if (this.selectedCategory()?.id === id) {
            this.getCategoryById(id);
          }
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors de la mise à jour de la catégorie');
        this.loading.set(false);
      }
    });
  }

  // Delete category
  deleteCategory(id: number, moveChildrenTo?: number): void {
    this.loading.set(true);
    this.error.set(null);
    
    const url = moveChildrenTo 
      ? `/categories/${id}?moveChildrenTo=${moveChildrenTo}` 
      : `/categories/${id}`;
    
    this.api.delete<CategoryResponse>(url).subscribe({
      next: (response) => {
        if (response.success) {
          this.getCategoryTree();
          this.getCategories();
          if (this.selectedCategory()?.id === id) {
            this.selectedCategory.set(null);
          }
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors de la suppression de la catégorie');
        this.loading.set(false);
      }
    });
  }

  // Reorder categories
  reorderCategories(items: { id: number; parentId: number | null; sortOrder: number }[]): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.api.post<CategoryResponse>('/categories/reorder', { items }).subscribe({
      next: (response) => {
        if (response.success) {
          this.getCategoryTree();
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Erreur lors de la réorganisation des catégories');
        this.loading.set(false);
      }
    });
  }

  // Get documents in category
  getCategoryDocuments(categoryId: number, params?: { page?: number; limit?: number }): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.api.get<any>(`/categories/${categoryId}/documents`, params).subscribe({
      next: (response) => {
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Erreur lors de la récupération des documents');
        this.loading.set(false);
      }
    });
  }

  // Clear selected category
  clearSelection(): void {
    this.selectedCategory.set(null);
  }

  // Clear error
  clearError(): void {
    this.error.set(null);
  }

  // Helper to flatten tree
  flattenTree(tree: CategoryTreeNode[]): Category[] {
    const result: Category[] = [];
    
    const flatten = (nodes: CategoryTreeNode[]) => {
      for (const node of nodes) {
        result.push(node);
        if (node.children && node.children.length > 0) {
          flatten(node.children);
        }
      }
    };
    
    flatten(tree);
    return result;
  }

  // Get hierarchical category options with indentation for dropdowns
  getCategoryOptions(tree: CategoryTreeNode[] = this.categoryTree()): { id: number; name: string; level: number }[] {
    const result: { id: number; name: string; level: number }[] = [];
    
    const processNode = (node: CategoryTreeNode, level: number) => {
      // Add indentation based on level
      const indent = '  '.repeat(level);
      result.push({
        id: node.id,
        name: indent + (level > 0 ? '└─ ' : '') + node.name,
        level: level
      });
      
      if (node.children && node.children.length > 0) {
        for (const child of node.children) {
          processNode(child, level + 1);
        }
      }
    };
    
    for (const node of tree) {
      processNode(node, 0);
    }
    
    return result;
  }
}
