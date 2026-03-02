import { Component, OnInit, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DocumentService } from '../../../core/services/document.service';
import { CategoryService } from '../../../core/services/category.service';
import { Document } from '../../../core/models/document.model';

export interface DocumentGroup {
  categoryName: string;
  categoryId: number | null;
  categoryColor?: string;
  documents: Document[];
  count: number;
  expanded: boolean;
}

export type SortField = 'title' | 'createdAt' | 'size';
export type SortDirection = 'asc' | 'desc';

@Component({
  selector: 'app-document-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="documents-page">
      <div class="page-header">
        <h1>📄 Documents</h1>
        <a routerLink="/documents/upload" class="btn-primary">
          ➕ Nouveau document
        </a>
      </div>

      <div class="filters">
        <input 
          type="text" 
          placeholder="Rechercher..." 
          [(ngModel)]="searchQuery"
          (input)="onSearch()"
          class="search-input"
        >
        <select [(ngModel)]="statusFilter" (change)="onFilterChange()" class="filter-select">
          <option value="">Tous les statuts</option>
          <option value="draft">Brouillon</option>
          <option value="pending">En attente</option>
          <option value="approved">Approuvé</option>
          <option value="rejected">Rejeté</option>
          <option value="archived">Archivé</option>
        </select>
        <select [(ngModel)]="categoryFilter" (change)="onFilterChange()" class="filter-select">
          <option value="">Toutes les catégories</option>
          @for (category of categoryOptions(); track category.id) {
            <option [value]="category.id">{{ category.name }}</option>
          }
        </select>
        <button 
          (click)="toggleGroupByCategory()" 
          class="btn-group"
          [class.active]="groupByCategory()"
          title="Grouper par catégorie"
        >
          📁 {{ groupByCategory() ? 'Vue groupée' : 'Grouper' }}
        </button>
        @if (groupByCategory()) {
          <button 
            (click)="toggleShowEmptyCategories()" 
            class="btn-group"
            [class.active]="showEmptyCategories()"
            title="Afficher les catégories vides"
          >
            📭 {{ showEmptyCategories() ? 'Sans vide' : 'Avec vide' }}
          </button>
        }
      </div>

      @if (loading()) {
        <div class="loading">Chargement...</div>
      }

      @if (groupByCategory()) {
        <!-- Vue groupée par catégorie -->
        <div class="category-groups">
          @for (group of documentGroups(); track group.categoryId) {
            <div class="category-group" [class.collapsed]="!group.expanded">
              <div 
                class="category-header" 
                (click)="toggleGroupExpand(group)"
                [style.borderLeftColor]="group.categoryColor || '#0EA5E9'"
              >
                <span class="expand-icon">{{ group.expanded ? '▼' : '▶' }}</span>
                <span class="category-icon" [style.backgroundColor]="group.categoryColor || '#E0F2FE'">📂</span>
                <h2 class="category-title">
                  {{ group.categoryName }}
                  <span class="category-count">({{ group.count }})</span>
                </h2>
                <button 
                  class="btn-filter-category" 
                  (click)="filterByCategory(group.categoryId); $event.stopPropagation()"
                  title="Filtrer par cette catégorie"
                >
                  🔍
                </button>
              </div>
              @if (group.expanded) {
                <div class="group-controls">
                  <span class="sort-label">Trier par:</span>
                  <button 
                    class="btn-sort" 
                    [class.active]="sortField() === 'title'"
                    (click)="setSortField('title')"
                  >
                    Nom {{ sortField() === 'title' ? (sortDirection() === 'asc' ? '↑' : '↓') : '' }}
                  </button>
                  <button 
                    class="btn-sort" 
                    [class.active]="sortField() === 'createdAt'"
                    (click)="setSortField('createdAt')"
                  >
                    Date {{ sortField() === 'createdAt' ? (sortDirection() === 'asc' ? '↑' : '↓') : '' }}
                  </button>
                  <button 
                    class="btn-sort" 
                    [class.active]="sortField() === 'size'"
                    (click)="setSortField('size')"
                  >
                    Taille {{ sortField() === 'size' ? (sortDirection() === 'asc' ? '↑' : '↓') : '' }}
                  </button>
                </div>
                <div class="documents-grid">
                  @for (doc of sortDocuments(group.documents); track doc.id) {
                    <div 
                      class="document-card"
                      draggable="true"
                      (dragstart)="onDragStart($event, doc)"
                      (dragend)="onDragEnd($event)"
                      [attr.data-category-id]="group.categoryId"
                    >
                      <div class="doc-icon">
                        {{ getDocIcon(doc.extension) }}
                      </div>
                      <div class="doc-info">
                        <h3>{{ doc.title }}</h3>
                        <p class="doc-meta">
                          {{ doc.originalName }} • {{ formatSize(doc.size) }}
                        </p>
                        <div class="doc-status" [class]="'status-' + doc.status">
                          {{ getStatusLabel(doc.status) }}
                        </div>
                      </div>
                      <div class="doc-actions">
                        <button (click)="previewDocument(doc)" class="btn-icon" title="Aperçu">👁️</button>
                        <button (click)="downloadDocument(doc)" class="btn-icon" title="Télécharger">⬇️</button>
                        <button (click)="editDocument(doc.id)" class="btn-icon" title="Modifier">✏️</button>
                        <button (click)="deleteDocument(doc.id)" class="btn-icon btn-danger" title="Supprimer">🗑️</button>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          } @empty {
            @if (!loading()) {
              <div class="empty-state">
                <span class="empty-icon">📂</span>
                <p>Aucun document trouvé</p>
                <a routerLink="/documents/upload" class="btn-primary">
                  Uploader votre premier document
                </a>
              </div>
            }
          }
          
          <!-- Drop zone for dragging -->
          @if (draggedDocument()) {
            <div 
              class="drop-zone"
              [class.active]="isDragOver()"
              (dragover)="onDragOver($event)"
              (dragleave)="onDragLeave($event)"
              (drop)="onDrop($event)"
            >
              <span>Déposer le document dans une catégorie</span>
            </div>
          }
        </div>
      } @else {
        <!-- Vue standard -->
        <div class="documents-grid">
          @for (doc of documents(); track doc.id) {
            <div class="document-card">
              <div class="doc-icon">
                {{ getDocIcon(doc.extension) }}
              </div>
              <div class="doc-info">
                <h3>{{ doc.title }}</h3>
                <p class="doc-meta">
                  {{ doc.originalName }} • {{ formatSize(doc.size) }}
                </p>
                <div class="doc-status" [class]="'status-' + doc.status">
                  {{ getStatusLabel(doc.status) }}
                </div>
                @if (doc.category) {
                  <span class="doc-category" [style.backgroundColor]="doc.category.name ? '#E0F2FE' : ''">
                    {{ doc.category.name }}
                  </span>
                }
              </div>
              <div class="doc-actions">
                <button (click)="previewDocument(doc)" class="btn-icon" title="Aperçu">👁️</button>
                <button (click)="downloadDocument(doc)" class="btn-icon" title="Télécharger">⬇️</button>
                <button (click)="editDocument(doc.id)" class="btn-icon" title="Modifier">✏️</button>
                <button (click)="deleteDocument(doc.id)" class="btn-icon btn-danger" title="Supprimer">🗑️</button>
              </div>
            </div>
          } @empty {
            @if (!loading()) {
              <div class="empty-state">
                <span class="empty-icon">📂</span>
                <p>Aucun document trouvé</p>
                <a routerLink="/documents/upload" class="btn-primary">
                  Uploader votre premier document
                </a>
              </div>
            }
          }
        </div>
      }

      @if (pagination().totalPages > 1 && !groupByCategory()) {
        <div class="pagination">
          <button 
            [disabled]="pagination().page === 1" 
            (click)="goToPage(pagination().page - 1)"
            class="btn-pagination"
          >
            Précédent
          </button>
          <span>Page {{ pagination().page }} sur {{ pagination().totalPages }}</span>
          <button 
            [disabled]="pagination().page === pagination().totalPages" 
            (click)="goToPage(pagination().page + 1)"
            class="btn-pagination"
          >
            Suivant
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .documents-page { padding: 32px; animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .page-header h1 { margin: 0; color: #0C4A6E; font-size: 32px; font-weight: 700; }
    .btn-primary { padding: 12px 24px; background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; border: none; border-radius: 10px; font-weight: 600; text-decoration: none; cursor: pointer; transition: all 0.3s; box-shadow: 0 4px 15px rgba(14,165,233,0.3); }
    .btn-primary:hover { transform: translateY(-3px); box-shadow: 0 8px 25px rgba(14,165,233,0.5); }
    .filters { display: flex; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; background: white; padding: 20px; border-radius: 16px; box-shadow: 0 4px 20px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; }
    .search-input, .filter-select { padding: 12px 16px; border: 2px solid #E0F2FE; border-radius: 10px; font-size: 14px; transition: all 0.3s; background: #F8FAFC; }
    .search-input:focus, .filter-select:focus { outline: none; border-color: #0EA5E9; background: white; box-shadow: 0 0 0 4px rgba(14,165,233,0.1); }
    .search-input { flex: 1; max-width: 400px; min-width: 200px; }
    .btn-group { padding: 12px 20px; background: #F1F5F9; border: 2px solid #E0F2FE; border-radius: 10px; cursor: pointer; font-size: 14px; font-weight: 600; color: #475569; transition: all 0.3s; }
    .btn-group:hover { background: #E0F2FE; border-color: #0EA5E9; color: #0EA5E9; }
    .btn-group.active { background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; border-color: #0EA5E9; box-shadow: 0 4px 15px rgba(14,165,233,0.3); }
    .documents-grid { display: grid; gap: 16px; }
    .document-card { background: white; border-radius: 16px; padding: 20px; display: flex; align-items: center; gap: 20px; box-shadow: 0 4px 15px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; transition: all 0.3s; animation: slideIn 0.3s ease-out; position: relative; overflow: hidden; cursor: grab; }
    .document-card:active { cursor: grabbing; }
    .document-card::before { content: ''; position: absolute; left: 0; top: 0; height: 100%; width: 4px; background: linear-gradient(180deg, #0EA5E9, #0284C7); opacity: 0; transition: opacity 0.3s; }
    .document-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(14,165,233,0.15); border-color: #0EA5E9; }
    .document-card:hover::before { opacity: 1; }
    @keyframes slideIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
    .doc-icon { font-size: 48px; width: 70px; height: 70px; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #E0F2FE, #BAE6FD); border-radius: 16px; transition: transform 0.3s; }
    .document-card:hover .doc-icon { transform: scale(1.1) rotate(5deg); }
    .doc-info { flex: 1; min-width: 0; }
    .doc-info h3 { margin: 0 0 8px; color: #0C4A6E; font-size: 18px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .doc-meta { margin: 0 0 12px; color: #64748B; font-size: 14px; display: flex; align-items: center; gap: 8px; }
    .doc-meta::before { content: '📎'; font-size: 12px; }
    .doc-status { display: inline-block; padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 600; margin-right: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
    .status-draft { background: linear-gradient(135deg, #E0F2FE, #BAE6FD); color: #0284C7; }
    .status-pending { background: linear-gradient(135deg, #FEF3C7, #FDE68A); color: #D97706; }
    .status-approved { background: linear-gradient(135deg, #D1FAE5, #A7F3D0); color: #059669; }
    .status-rejected { background: linear-gradient(135deg, #FEE2E2, #FECACA); color: #DC2626; }
    .status-archived { background: linear-gradient(135deg, #E5E7EB, #D1D5DB); color: #374151; }
    .doc-category { font-size: 12px; color: #0EA5E9; font-weight: 600; background: #E0F2FE; padding: 4px 10px; border-radius: 12px; }
    .doc-actions { display: flex; gap: 8px; }
    .btn-icon { padding: 10px 12px; background: #F1F5F9; border: none; border-radius: 10px; cursor: pointer; font-size: 16px; transition: all 0.2s; color: #475569; }
    .btn-icon:hover { background: #0EA5E9; color: white; transform: scale(1.1); }
    .btn-danger:hover { background: #EF4444; color: white; }
    .empty-state { text-align: center; padding: 80px 40px; background: white; border-radius: 20px; box-shadow: 0 8px 30px rgba(14,165,233,0.1); animation: fadeIn 0.5s ease-out; }
    .empty-icon { font-size: 80px; margin-bottom: 20px; display: block; animation: bounce 2s infinite; }
    @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
    .empty-state h3 { color: #0C4A6E; font-size: 24px; margin-bottom: 8px; }
    .empty-state p { color: #64748B; margin-bottom: 24px; }
    .loading { text-align: center; padding: 60px; color: #64748B; font-size: 18px; }
    .loading::after { content: ''; display: inline-block; width: 20px; height: 20px; border: 3px solid #E0F2FE; border-top-color: #0EA5E9; border-radius: 50%; animation: spin 1s linear infinite; margin-left: 10px; vertical-align: middle; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 16px; margin-top: 32px; }
    .btn-pagination { padding: 10px 20px; background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; border: none; border-radius: 10px; cursor: pointer; transition: all 0.3s; font-weight: 500; }
    .btn-pagination:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(14,165,233,0.4); }
    .btn-pagination:disabled { opacity: 0.4; cursor: not-allowed; background: #94A3B8; }
    .pagination span { color: #64748B; font-weight: 500; }
    
    /* Styles for grouped view */
    .category-groups { display: flex; flex-direction: column; gap: 24px; }
    .category-group { background: white; border-radius: 16px; padding: 20px; box-shadow: 0 4px 15px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; animation: fadeIn 0.4s ease-out; transition: all 0.3s; }
    .category-group.collapsed { padding-bottom: 12px; }
    .category-header { display: flex; align-items: center; gap: 12px; padding-bottom: 12px; border-bottom: 2px solid #E0F2FE; border-left: 4px solid #0EA5E9; padding-left: 12px; cursor: pointer; transition: all 0.2s; }
    .category-header:hover { background: #F8FAFC; border-radius: 8px; }
    .expand-icon { font-size: 12px; color: #64748B; transition: transform 0.2s; }
    .category-icon { font-size: 28px; width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; background: #E0F2FE; border-radius: 12px; transition: transform 0.2s; }
    .category-group:not(.collapsed) .category-icon { transform: scale(1.1); }
    .category-title { margin: 0; color: #0C4A6E; font-size: 20px; font-weight: 700; display: flex; align-items: center; gap: 8px; flex: 1; }
    .category-count { font-size: 14px; color: #64748B; font-weight: 500; }
    .btn-filter-category { padding: 8px 12px; background: #F1F5F9; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; transition: all 0.2s; opacity: 0; }
    .category-header:hover .btn-filter-category { opacity: 1; }
    .btn-filter-category:hover { background: #0EA5E9; }
    .group-controls { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; padding: 12px; background: #F8FAFC; border-radius: 10px; }
    .sort-label { font-size: 13px; color: #64748B; font-weight: 500; }
    .btn-sort { padding: 6px 12px; background: white; border: 1px solid #E0F2FE; border-radius: 6px; cursor: pointer; font-size: 12px; color: #64748B; transition: all 0.2s; }
    .btn-sort:hover { border-color: #0EA5E9; color: #0EA5E9; }
    .btn-sort.active { background: #0EA5E9; color: white; border-color: #0EA5E9; }
    
    /* Drop zone styles */
    .drop-zone { padding: 20px; border: 2px dashed #E0F2FE; border-radius: 12px; text-align: center; color: #64748B; transition: all 0.3s; margin-top: 16px; }
    .drop-zone.active { border-color: #0EA5E9; background: #E0F2FE; color: #0EA5E9; }
    
    /* Dragging styles */
    .document-card.dragging { opacity: 0.5; transform: scale(0.95); }
  `]
})
export class DocumentListComponent implements OnInit {
  documents = signal<Document[]>([]);
  loading = signal(false);
  pagination = signal({ page: 1, limit: 20, total: 0, totalPages: 0 });
  groupByCategory = signal(false);
  showEmptyCategories = signal(false);
  sortField = signal<SortField>('createdAt');
  sortDirection = signal<SortDirection>('desc');
  
  // Drag and drop
  draggedDocument = signal<Document | null>(null);
  isDragOver = signal(false);
  targetCategoryId = signal<number | null>(null);

  searchQuery = '';
  statusFilter = '';
  categoryFilter = '';

  // Map to track expanded state for each category
  private expandedStates = new Map<number | string, boolean>();

  constructor(
    private documentService: DocumentService,
    public categoryService: CategoryService,
    private route: ActivatedRoute
  ) {
    // Load preferences from localStorage
    effect(() => {
      const savedGroupBy = localStorage.getItem('documentGroupByCategory');
      if (savedGroupBy !== null) {
        this.groupByCategory.set(savedGroupBy === 'true');
      }
      
      const savedShowEmpty = localStorage.getItem('documentShowEmptyCategories');
      if (savedShowEmpty !== null) {
        this.showEmptyCategories.set(savedShowEmpty === 'true');
      }
    });

    // React to document service changes - this replaces the setTimeout race condition
    effect(() => {
      const docs = this.documentService.documents();
      const pag = this.documentService.pagination();
      const loading = this.documentService.loading();
      
      // Update local signals when service signals change
      this.documents.set(docs);
      this.pagination.set(pag);
      this.loading.set(loading);
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.searchQuery = params['search'];
      }
      if (params['category']) {
        this.categoryFilter = params['category'];
      }
      this.loadDocuments();
    });
    
    this.documentService.getCategories();
    this.categoryService.getCategoryTree();
  }

  // Computed signal for hierarchical category options
  categoryOptions = computed(() => this.categoryService.getCategoryOptions());

  // Computed signal to group documents by category
  documentGroups = computed((): DocumentGroup[] => {
    const docs = this.documents();
    if (docs.length === 0 && !this.showEmptyCategories()) return [];

    const groups: Map<string | number, DocumentGroup> = new Map();
    
    // If showing empty categories, get all categories from service
    if (this.showEmptyCategories()) {
      const categories = this.categoryService.categories();
      categories.forEach(cat => {
        groups.set(cat.name, {
          categoryName: cat.name,
          categoryId: cat.id,
          categoryColor: cat.color || '#0EA5E9',
          documents: [],
          count: 0,
          expanded: this.isGroupExpanded(cat.id)
        });
      });
    }

    // Group documents
    docs.forEach(doc => {
      const categoryKey = doc.category?.name || 'Non classé';
      const categoryId = doc.category?.id || null;
      const categoryColor = doc.category ? '#0EA5E9' : '#94A3B8';
      
      if (!groups.has(categoryKey)) {
        groups.set(categoryKey, {
          categoryName: categoryKey,
          categoryId: categoryId,
          categoryColor: categoryColor,
          documents: [],
          count: 0,
          expanded: this.isGroupExpanded(categoryId)
        });
      }
      
      const group = groups.get(categoryKey)!;
      group.documents.push(doc);
      group.count++;
    });

    // Sort groups by category name, with "Non classé" at the end
    return Array.from(groups.values())
      .filter(g => this.showEmptyCategories() || g.count > 0)
      .sort((a, b) => {
        if (a.categoryName === 'Non classé') return 1;
        if (b.categoryName === 'Non classé') return -1;
        return a.categoryName.localeCompare(b.categoryName);
      });
  });

  private isGroupExpanded(categoryId: number | null): boolean {
    const key = categoryId ?? 'uncategorized';
    if (!this.expandedStates.has(key)) {
      this.expandedStates.set(key, true); // Default expanded
    }
    return this.expandedStates.get(key)!;
  }

  toggleGroupExpand(group: DocumentGroup): void {
    const key = group.categoryId ?? 'uncategorized';
    this.expandedStates.set(key, !group.expanded);
    // Trigger recomputation
    this.documentGroups();
  }

  toggleGroupByCategory(): void {
    this.groupByCategory.update(v => {
      const newValue = !v;
      localStorage.setItem('documentGroupByCategory', String(newValue));
      return newValue;
    });
  }

  toggleShowEmptyCategories(): void {
    this.showEmptyCategories.update(v => {
      const newValue = !v;
      localStorage.setItem('documentShowEmptyCategories', String(newValue));
      return newValue;
    });
  }

  setSortField(field: SortField): void {
    if (this.sortField() === field) {
      this.sortDirection.update(v => v === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
  }

  sortDocuments(documents: Document[]): Document[] {
    const field = this.sortField();
    const direction = this.sortDirection();
    
    return [...documents].sort((a, b) => {
      let comparison = 0;
      
      switch (field) {
        case 'title':
          comparison = (a.title || '').localeCompare(b.title || '');
          break;
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'size':
          comparison = a.size - b.size;
          break;
      }
      
      return direction === 'asc' ? comparison : -comparison;
    });
  }

  filterByCategory(categoryId: number | null): void {
    if (categoryId === null) {
      this.categoryFilter = '';
    } else {
      this.categoryFilter = String(categoryId);
    }
    this.onFilterChange();
  }

  // Drag and drop methods
  onDragStart(event: DragEvent, doc: Document): void {
    this.draggedDocument.set(doc);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(doc.id));
    }
    (event.target as HTMLElement).classList.add('dragging');
  }

  onDragEnd(event: DragEvent): void {
    this.draggedDocument.set(null);
    this.isDragOver.set(false);
    this.targetCategoryId.set(null);
    (event.target as HTMLElement).classList.remove('dragging');
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent): void {
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    const doc = this.draggedDocument();
    if (!doc) return;

    const target = event.target as HTMLElement;
    const groupElement = target.closest('.category-group');
    
    if (groupElement) {
      const categoryIdAttr = groupElement.getAttribute('data-category-id');
      const newCategoryId = categoryIdAttr ? Number(categoryIdAttr) : null;
      
      if (newCategoryId !== doc.categoryId) {
        this.moveDocumentToCategory(doc.id, newCategoryId);
      }
    }
    
    this.draggedDocument.set(null);
    this.isDragOver.set(false);
  }

  moveDocumentToCategory(documentId: number, newCategoryId: number | null): void {
    this.documentService.updateDocument(documentId, {
      categoryId: newCategoryId
    } as any);
    
    setTimeout(() => this.loadDocuments(), 500);
  }

  loadDocuments(): void {
    this.documentService.getDocuments({
      page: this.pagination().page,
      limit: 20,
      search: this.searchQuery || undefined,
      status: this.statusFilter || undefined,
      categoryId: this.categoryFilter ? Number(this.categoryFilter) : undefined
    });
  }

  onSearch(): void {
    this.pagination.update(p => ({ ...p, page: 1 }));
    this.loadDocuments();
  }

  onFilterChange(): void {
    this.pagination.update(p => ({ ...p, page: 1 }));
    this.loadDocuments();
  }

  goToPage(page: number): void {
    this.pagination.update(p => ({ ...p, page }));
    this.loadDocuments();
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      draft: 'Brouillon', pending: 'En attente', approved: 'Approuvé',
      rejected: 'Rejeté', archived: 'Archivé'
    };
    return labels[status] || status;
  }

  getDocIcon(extension: string | undefined): string {
    if (!extension) return '📄';
    const ext = extension.toLowerCase();
    if (ext === '.pdf') return '📕';
    if (['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg', '.webp'].includes(ext)) return '🖼️';
    if (ext.includes('doc') || ext.includes('word')) return '📘';
    if (ext.includes('xls') || ext.includes('excel')) return '📗';
    if (ext.includes('ppt') || ext.includes('powerpoint')) return '📙';
    if (ext === '.txt') return '📝';
    if (ext === '.zip' || ext === '.rar' || ext === '.7z') return '📦';
    if (ext === '.mp3' || ext === '.wav' || ext === '.flac') return '🎵';
    if (ext === '.mp4' || ext === '.avi' || ext === '.mkv') return '🎬';
    return '📄';
  }

  previewDocument(doc: Document): void {
    const previewUrl = this.documentService.previewDocument(doc.id);
    window.open(previewUrl, '_blank');
  }

  downloadDocument(doc: Document): void {
    this.documentService.downloadDocument(doc.id, doc.originalName);
  }

  editDocument(id: number): void {
    console.log('Edit document:', id);
  }

  deleteDocument(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce document ?')) {
      this.documentService.deleteDocument(id);
      setTimeout(() => this.loadDocuments(), 500);
    }
  }
}
