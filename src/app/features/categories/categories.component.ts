import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService, CategoryTreeNode, type Category } from '../../core/services/category.service';
import { DocumentService } from '../../core/services/document.service';

type ViewMode = 'tree' | 'list' | 'hybrid';
type SortField = 'name' | 'documentCount' | 'createdAt' | 'sortOrder';
type SortDirection = 'asc' | 'desc';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="categories-page"
      [class.dragover]="isDragOver()"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
    >
      <div class="page-header">
        <div class="header-left">
          <h1>📁 Catégories</h1>
          <span class="category-count">{{ flatCategories().length }} catégories</span>
        </div>
        <button class="btn btn-primary" (click)="openCreateModal()">
          <span class="icon">+</span> Nouvelle catégorie
        </button>
      </div>

      <!-- Search and Filters -->
      <div class="filters-bar">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input 
            type="text" 
            placeholder="Rechercher une catégorie..." 
            [(ngModel)]="searchTerm"
            (input)="filterCategories()"
          />
          @if (searchTerm) {
            <button class="clear-search" (click)="clearSearch()">×</button>
          }
        </div>
        
        <div class="view-options">
          <div class="view-toggle">
            <button 
              [class.active]="viewMode() === 'tree'" 
              (click)="viewMode.set('tree')"
              title="Arborescence"
            >
              🌳 Arborescence
            </button>
            <button 
              [class.active]="viewMode() === 'hybrid'" 
              (click)="viewMode.set('hybrid')"
              title="Vue hybride"
            >
              🌿 Hybride
            </button>
            <button 
              [class.active]="viewMode() === 'list'" 
              (click)="viewMode.set('list')"
              title="Liste"
            >
              📋 Liste
            </button>
          </div>

          @if (viewMode() !== 'tree') {
            <div class="sort-controls">
              <span class="sort-label">Trier par:</span>
              <select [(ngModel)]="sortField" (change)="sortCategories()">
                <option value="name">Nom</option>
                <option value="documentCount">Documents</option>
                <option value="sortOrder">Ordre</option>
                <option value="createdAt">Date</option>
              </select>
              <button class="sort-direction" (click)="toggleSortDirection()" [title]="sortDirection() === 'asc' ? 'Croissant' : 'Décroissant'">
                {{ sortDirection() === 'asc' ? '↑' : '↓' }}
              </button>
            </div>
          }
        </div>
      </div>

      <!-- Selected Category Breadcrumb -->
      @if (selectedCategory()) {
        <div class="breadcrumb-bar">
          <span class="breadcrumb-label">Sélectionné:</span>
          <span class="breadcrumb-path">
            {{ getCategoryPath(selectedCategory()!) }}
          </span>
          <button class="btn-icon" title="Copier le chemin" (click)="copyPath(selectedCategory()!)">
            📋
          </button>
          <button class="btn-icon" title="Désélectionner" (click)="selectedCategory.set(null)">
            ×
          </button>
        </div>
      }

      <!-- Drop Zone Indicator -->
      @if (isDragOver()) {
        <div class="global-drop-overlay">
          <div class="drop-indicator">
            <span class="drop-icon">📥</span>
            <p>Déposez vos fichiers ici pour les uploader</p>
            @if (hoveredCategory()) {
              <p class="drop-target">Vers: <strong>{{ hoveredCategory()?.name }}</strong></p>
            }
          </div>
        </div>
      }

      <!-- Error Message -->
      @if (categoryService.error()) {
        <div class="alert alert-error">
          {{ categoryService.error() }}
          <button (click)="categoryService.clearError()">×</button>
        </div>
      }

      <!-- Upload Progress -->
      @if (uploading()) {
        <div class="upload-progress-bar">
          <div class="progress-fill" [style.width.%]="uploadProgress()"></div>
          <span>Upload en cours... {{ uploadProgress() }}%</span>
        </div>
      }

      <!-- Loading -->
      @if (categoryService.loading()) {
        <div class="loading">Chargement...</div>
      }

      <!-- Tree View with Drag & Drop -->
      @if (viewMode() === 'tree' && !categoryService.loading()) {
        <div class="category-tree">
          @for (category of categoryService.categoryTree(); track category.id) {
            <ng-container *ngTemplateOutlet="categoryNode; context: { $implicit: category, level: 0 }"></ng-container>
          }
        </div>
      }

      <!-- Hybrid View (List with Tree Indentation) -->
      @if (viewMode() === 'hybrid' && !categoryService.loading()) {
        <div class="category-hybrid">
          <table class="hybrid-table">
            <thead>
              <tr>
                <th class="col-name">Nom</th>
                <th class="col-path">Chemin</th>
                <th class="col-docs">Documents</th>
                <th class="col-date">Créé le</th>
                <th class="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (category of sortedAndFilteredCategories(); track category.id) {
                <tr class="hybrid-row" 
                  [class.selected]="selectedCategory()?.id === category.id"
                  [style.--level]="getCategoryLevel(category.id)"
                >
                  <td class="col-name">
                    <div class="name-cell">
                      <span class="level-indicator" [style.background]="getLevelColor(getCategoryLevel(category.id))"></span>
                      <span class="category-icon" [style.color]="category.color">
                        {{ category.icon || '📁' }}
                      </span>
                      <span class="category-name" [style.color]="category.color">
                        {{ category.name }}
                      </span>
                      @if (category.isSystem) {
                        <span class="badge badge-system">Système</span>
                      }
                    </div>
                  </td>
                  <td class="col-path">
                    <span class="path-cell" [title]="getCategoryPath(category)">
                      {{ getCategoryPath(category) }}
                    </span>
                  </td>
                  <td class="col-docs">
                    <span class="doc-count">
                      📄 {{ category.documentCount || 0 }}
                    </span>
                  </td>
                  <td class="col-date">
                    {{ category.createdAt ? formatDate(category.createdAt) : '-' }}
                  </td>
                  <td class="col-actions">
                    <button class="btn-icon" title="Ajouter une sous-catégorie" (click)="openCreateModal(category)">
                      ➕
                    </button>
                    <button class="btn-icon" title="Modifier" (click)="openEditModal(category)">✏️</button>
                    @if (!category.isSystem) {
                      <button class="btn-icon" title="Supprimer" (click)="confirmDelete(category)">🗑️</button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- List View (Flat Table with Sorting) -->
      @if (viewMode() === 'list' && !categoryService.loading()) {
        <div class="category-list">
          <table>
            <thead>
              <tr>
                <th class="sortable" (click)="setSortField('name')">
                  Nom 
                  @if (sortField() === 'name') {
                    <span class="sort-indicator">{{ sortDirection() === 'asc' ? '↑' : '↓' }}</span>
                  }
                </th>
                <th>Description</th>
                <th>Parent</th>
                <th class="sortable" (click)="setSortField('documentCount')">
                  Documents
                  @if (sortField() === 'documentCount') {
                    <span class="sort-indicator">{{ sortDirection() === 'asc' ? '↑' : '↓' }}</span>
                  }
                </th>
                <th>Créé par</th>
                <th class="sortable" (click)="setSortField('createdAt')">
                  Date
                  @if (sortField() === 'createdAt') {
                    <span class="sort-indicator">{{ sortDirection() === 'asc' ? '↑' : '↓' }}</span>
                  }
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (category of sortedAndFilteredCategories(); track category.id) {
                <tr [class.selected]="selectedCategory()?.id === category.id">
                  <td>
                    <span class="category-name-cell">
                      <span class="category-icon" [style.color]="category.color">
                        {{ category.icon || '📁' }}
                      </span>
                      <span [style.color]="category.color">{{ category.name }}</span>
                      @if (category.isSystem) {
                        <span class="badge badge-system">Système</span>
                      }
                    </span>
                  </td>
                  <td>{{ category.description || '-' }}</td>
                  <td>
                    <span class="parent-name" [title]="getParentName(category.parentId)">
                      {{ getParentName(category.parentId) || '-' }}
                    </span>
                  </td>
                  <td>{{ category.documentCount || 0 }}</td>
                  <td>{{ category.creator?.firstName }} {{ category.creator?.lastName }}</td>
                  <td>{{ category.createdAt ? formatDate(category.createdAt) : '-' }}</td>
                  <td class="actions">
                    <button class="btn-icon" title="Modifier" (click)="openEditModal(category)">✏️</button>
                    @if (!category.isSystem) {
                      <button class="btn-icon" title="Supprimer" (click)="confirmDelete(category)">🗑️</button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- Empty State -->
      @if (!categoryService.loading() && categoryService.categoryTree().length === 0) {
        <div class="empty-state">
          <div class="empty-icon">📁</div>
          <h3>Aucune catégorie</h3>
          <p>Créez votre première catégorie pour organiser vos documents.</p>
          <button class="btn btn-primary" (click)="openCreateModal()">
            + Nouvelle catégorie
          </button>
        </div>
      }

      <!-- Empty Search Result -->
      @if (!categoryService.loading() && categoryService.categoryTree().length > 0 && sortedAndFilteredCategories().length === 0 && searchTerm) {
        <div class="empty-state">
          <div class="empty-icon">🔍</div>
          <h3>Aucun résultat</h3>
          <p>Aucune catégorie ne correspond à "{{ searchTerm }}"</p>
          <button class="btn btn-secondary" (click)="clearSearch()">
            Effacer la recherche
          </button>
        </div>
      }

      <!-- Create/Edit Modal -->
      @if (showModal()) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2>{{ editingCategory() ? 'Modifier' : 'Nouvelle' }} catégorie</h2>
              <button class="close-btn" (click)="closeModal()">×</button>
            </div>
            <div class="modal-body">
              <form (ngSubmit)="saveCategory()">
                <div class="form-group">
                  <label for="name">Nom *</label>
                  <input 
                    type="text" 
                    id="name" 
                    [(ngModel)]="categoryForm.name" 
                    name="name"
                    required
                    placeholder="Nom de la catégorie"
                  />
                </div>

                <div class="form-group">
                  <label for="description">Description</label>
                  <textarea 
                    id="description" 
                    [(ngModel)]="categoryForm.description" 
                    name="description"
                    rows="3"
                    placeholder="Description de la catégorie"
                  ></textarea>
                </div>

                <div class="form-group">
                  <label for="parent">Catégorie parente</label>
                  <select 
                    id="parent" 
                    [(ngModel)]="categoryForm.parentId" 
                    name="parent"
                  >
                    <option [ngValue]="null">Aucune (Catégorie racine)</option>
                    @for (cat of flatCategories(); track cat.id) {
                      @if (cat.id !== editingCategory()?.id) {
                        <option [ngValue]="cat.id">
                          {{ getCategoryPath(cat) }}
                        </option>
                      }
                    }
                  </select>
                </div>

                <div class="form-row">
                  <div class="form-group">
                    <label for="icon">Icône</label>
                    <div class="icon-input">
                      <input 
                        type="text" 
                        id="icon" 
                        [(ngModel)]="categoryForm.icon" 
                        name="icon"
                        placeholder="📁"
                      />
                      <span class="icon-preview">{{ categoryForm.icon || '📁' }}</span>
                    </div>
                  </div>

                  <div class="form-group">
                    <label for="color">Couleur</label>
                    <div class="color-input">
                      <input 
                        type="color" 
                        id="color" 
                        [(ngModel)]="categoryForm.color" 
                        name="color"
                      />
                      <span class="color-value">{{ categoryForm.color }}</span>
                    </div>
                  </div>

                  <div class="form-group">
                    <label for="sortOrder">Ordre</label>
                    <input 
                      type="number" 
                      id="sortOrder" 
                      [(ngModel)]="categoryForm.sortOrder" 
                      name="sortOrder"
                      min="0"
                    />
                  </div>
                </div>

                <div class="modal-actions">
                  <button type="button" class="btn btn-secondary" (click)="closeModal()">
                    Annuler
                  </button>
                  <button type="submit" class="btn btn-primary" [disabled]="categoryService.loading()">
                    @if (categoryService.loading()) {
                      Chargement...
                    } @else {
                      {{ editingCategory() ? 'Modifier' : 'Créer' }}
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      }

      <!-- Delete Confirmation Modal -->
      @if (showDeleteModal()) {
        <div class="modal-overlay" (click)="closeDeleteModal()">
          <div class="modal modal-small" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2>Confirmer la suppression</h2>
              <button class="close-btn" (click)="closeDeleteModal()">×</button>
            </div>
            <div class="modal-body">
              <p>Êtes-vous sûr de vouloir supprimer la catégorie <strong>{{ categoryToDelete()?.name }}</strong> ?</p>
              <p class="delete-warning">Cette action est irréversible.</p>
              
              @if (categoryToDelete()?.children && categoryToDelete()?.children!.length > 0) {
                <div class="alert alert-warning">
                  Cette catégorie contient {{ categoryToDelete()?.children?.length }} sous-catégorie(s).
                </div>
                <div class="form-group">
                  <label>Déplacer les sous-catégories vers :</label>
                  <select [(ngModel)]="moveChildrenTo">
                    <option [ngValue]="null">Supprimer également</option>
                    @for (cat of flatCategories(); track cat.id) {
                      @if (cat.id !== categoryToDelete()?.id) {
                        <option [ngValue]="cat.id">{{ getCategoryPath(cat) }}</option>
                      }
                    }
                  </select>
                </div>
              }
            </div>
            <div class="modal-actions">
              <button class="btn btn-secondary" (click)="closeDeleteModal()">Annuler</button>
              <button class="btn btn-danger" (click)="deleteCategory()" [disabled]="categoryService.loading()">
                Supprimer
              </button>
            </div>
          </div>
        </div>
      }
    </div>

    <!-- Recursive template for tree view with connector lines -->
    <ng-template #categoryNode let-category let-level="level">
      <div class="tree-node" [style.--level]="level">
        <div class="node-content" 
          [class.selected]="selectedCategory()?.id === category.id"
          [class.drag-over]="hoveredCategory()?.id === category.id"
          (dragover)="onCategoryDragOver($event, category)"
          (dragleave)="onCategoryDragLeave($event)"
          (drop)="onCategoryDrop($event, category)"
        >
          <!-- Connector Line -->
          @if (level > 0) {
            <div class="connector-lines">
              @for (i of getLevelArray(level); track i) {
                <span class="connector-line"></span>
              }
            </div>
          }

          <!-- Expand/Collapse -->
          @if (category.children && category.children.length > 0) {
            <button 
              class="expand-btn" 
              (click)="toggleExpand(category)"
              [class.expanded]="categoryService.isExpanded(category.id)"
            >
              {{ categoryService.isExpanded(category.id) ? '▼' : '▶' }}
            </button>
          } @else {
            <span class="expand-placeholder"></span>
          }

          <!-- Icon & Name -->
          <span class="category-icon" [style.color]="category.color">
            {{ category.icon || '📁' }}
          </span>
          <span class="category-name" (click)="selectCategory(category)" [style.color]="category.color">
            {{ category.name }}
          </span>

          <!-- Breadcrumb Preview -->
          <span class="breadcrumb-preview" [title]="getCategoryPath(category)">
            {{ getCategoryPath(category) }}
          </span>

          <!-- Badges -->
          @if (category.isSystem) {
            <span class="badge badge-system">Système</span>
          }

          <!-- Document Count -->
          <span class="doc-count" title="Nombre de documents">
            📄 {{ category.documentCount || 0 }}
          </span>

          <!-- Actions -->
          <div class="node-actions">
            <button class="btn-icon" title="Copier le chemin" (click)="copyPath(category)">
              📋
            </button>
            <button class="btn-icon" title="Ajouter une sous-catégorie" (click)="openCreateModal(category)">
              ➕
            </button>
            @if (!category.isSystem) {
              <button class="btn-icon" title="Modifier" (click)="openEditModal(category)">✏️</button>
              <button class="btn-icon" title="Supprimer" (click)="confirmDelete(category)">🗑️</button>
            }
          </div>
        </div>

        <!-- Children -->
        @if (categoryService.isExpanded(category.id) && category.children && category.children.length > 0) {
          <div class="tree-children">
            @for (child of category.children; track child.id) {
              <ng-container *ngTemplateOutlet="categoryNode; context: { $implicit: child, level: level + 1 }"></ng-container>
            }
          </div>
        }
      </div>
    </ng-template>
  `,
  styles: [`
    .categories-page {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
      animation: pageFadeIn 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    }

    @keyframes pageFadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes staggerFadeIn {
      from { opacity: 0; transform: translateX(-10px); }
      to { opacity: 1; transform: translateX(0); }
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      animation: fadeIn 0.4s ease-out;
    }

    .header-left {
      display: flex;
      align-items: baseline;
      gap: 16px;
    }

    .page-header h1 {
      margin: 0;
      font-size: 32px;
      font-weight: 700;
      color: #0C4A6E;
      background: linear-gradient(135deg, #0C4A6E 0%, #0369A1 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .category-count {
      font-size: 14px;
      color: #64748B;
      background: #F1F5F9;
      padding: 4px 12px;
      border-radius: 20px;
    }

    .filters-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      gap: 16px;
      flex-wrap: wrap;
      animation: fadeIn 0.5s ease-out 0.1s both;
    }

    .search-box {
      position: relative;
      flex: 1;
      max-width: 400px;
    }

    .search-icon {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 14px;
      opacity: 0.6;
    }

    .search-box input {
      padding: 12px 40px 12px 42px;
      border: 2px solid #E0F2FE;
      border-radius: 12px;
      width: 100%;
      font-size: 14px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      background: #F8FAFC;
    }

    .search-box input:focus {
      outline: none;
      border-color: #0EA5E9;
      background: white;
      box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.15), 0 4px 12px rgba(14, 165, 233, 0.1);
      transform: translateY(-1px);
    }

    .clear-search {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      background: #E2E8F0;
      border: none;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      cursor: pointer;
      color: #64748B;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .clear-search:hover {
      background: #CBD5E1;
      color: #334155;
    }

    .view-options {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .view-toggle {
      display: flex;
      gap: 4px;
      background: white;
      padding: 6px;
      border-radius: 14px;
      box-shadow: 0 4px 20px rgba(14, 165, 233, 0.12);
      border: 1px solid #E0F2FE;
    }

    .view-toggle button {
      padding: 10px 16px;
      border: none;
      background: transparent;
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      color: #64748B;
      font-weight: 600;
      font-size: 13px;
      white-space: nowrap;
    }

    .view-toggle button:hover:not(.active) {
      background: #F0F9FF;
      color: #0EA5E9;
    }

    .view-toggle button.active {
      background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%);
      color: white;
      box-shadow: 0 4px 15px rgba(14, 165, 233, 0.35);
      transform: translateY(-1px);
    }

    .sort-controls {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .sort-label {
      font-size: 13px;
      color: #64748B;
      font-weight: 500;
    }

    .sort-controls select {
      padding: 8px 12px;
      border: 2px solid #E0F2FE;
      border-radius: 8px;
      font-size: 13px;
      background: white;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .sort-controls select:focus {
      outline: none;
      border-color: #0EA5E9;
    }

    .sort-direction {
      background: linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%);
      border: none;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      color: #0EA5E9;
      transition: all 0.2s ease;
    }

    .sort-direction:hover {
      background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%);
      color: white;
    }

    .breadcrumb-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%);
      border-radius: 12px;
      margin-bottom: 20px;
      border: 1px solid #E0F2FE;
    }

    .breadcrumb-label {
      font-size: 13px;
      color: #64748B;
      font-weight: 500;
    }

    .breadcrumb-path {
      flex: 1;
      font-size: 14px;
      color: #0C4A6E;
      font-weight: 600;
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      font-size: 14px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      font-weight: 600;
    }

    .btn-primary {
      background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%);
      color: white;
      box-shadow: 0 4px 15px rgba(14, 165, 233, 0.3), inset 0 1px 0 rgba(255,255,255,0.2);
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(14, 165, 233, 0.4), inset 0 1px 0 rgba(255,255,255,0.2);
    }

    .btn-secondary {
      background: linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%);
      color: #475569;
      border: 1px solid #E2E8F0;
    }

    .btn-secondary:hover {
      background: linear-gradient(135deg, #E2E8F0 0%, #CBD5E1 100%);
    }

    .btn-danger {
      background: linear-gradient(135deg, #FEE2E2 0%, #FECACA 100%);
      color: #DC2626;
      border: 1px solid #FECACA;
    }

    .btn-danger:hover {
      background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
      color: white;
    }

    .btn-icon {
      background: none;
      border: none;
      cursor: pointer;
      padding: 8px 10px;
      font-size: 16px;
      opacity: 0.6;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      border-radius: 8px;
    }

    .btn-icon:hover {
      opacity: 1;
      background: linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%);
      transform: scale(1.1);
    }

    /* Tree View with Connector Lines */
    .category-tree {
      background: white;
      border-radius: 20px;
      padding: 24px;
      box-shadow: 0 10px 40px rgba(14, 165, 233, 0.12), 0 0 0 1px rgba(14, 165, 233, 0.05);
      border: 1px solid #E0F2FE;
      animation: slideIn 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateX(-30px); }
      to { opacity: 1; transform: translateX(0); }
    }

    .tree-node {
      margin-bottom: 4px;
      animation: staggerFadeIn 0.3s ease-out both;
    }

    .node-content {
      display: flex;
      align-items: center;
      padding: 12px 16px;
      border-radius: 12px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      background: white;
    }

    .node-content:hover {
      background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%);
      transform: translateX(4px);
      box-shadow: 0 2px 12px rgba(14, 165, 233, 0.1);
    }

    .node-content.selected {
      background: linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%);
      box-shadow: 0 0 0 2px rgba(14, 165, 233, 0.3);
    }

    .connector-lines {
      display: flex;
      position: absolute;
      left: -8px;
      top: 0;
      bottom: 0;
    }

    .connector-line {
      width: 20px;
      position: relative;
    }

    .connector-line::before {
      content: '';
      position: absolute;
      left: 8px;
      top: 0;
      height: 50%;
      width: 1px;
      background: #CBD5E1;
    }

    .connector-line::after {
      content: '';
      position: absolute;
      left: 8px;
      bottom: 0;
      height: 50%;
      width: 1px;
      background: #CBD5E1;
    }

    .expand-btn {
      background: linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%);
      border: none;
      cursor: pointer;
      padding: 6px;
      margin-right: 10px;
      color: #0EA5E9;
      font-size: 10px;
      border-radius: 6px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .expand-btn:hover, .expand-btn.expanded {
      background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%);
      color: white;
      transform: rotate(90deg);
    }

    .expand-placeholder {
      width: 24px;
      display: inline-block;
      flex-shrink: 0;
    }

    .category-icon {
      margin-right: 12px;
      font-size: 20px;
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #F0F9FF;
      border-radius: 10px;
    }

    .category-name {
      font-weight: 600;
      cursor: pointer;
      color: #0C4A6E;
      font-size: 14px;
      transition: color 0.2s ease;
    }

    .breadcrumb-preview {
      flex: 1;
      margin-left: 16px;
      font-size: 12px;
      color: #94A3B8;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 300px;
    }

    .badge {
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 10px;
      margin-left: 8px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .badge-system {
      background: #FEF3C7;
      color: #D97706;
    }

    .doc-count {
      color: #64748B;
      font-size: 12px;
      margin-left: 12px;
      background: #F1F5F9;
      padding: 4px 10px;
      border-radius: 20px;
    }

    .node-actions {
      display: flex;
      gap: 4px;
      margin-left: auto;
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    .node-content:hover .node-actions {
      opacity: 1;
    }

    .tree-children {
      margin-left: 24px;
      position: relative;
      padding-left: 12px;
    }

    .tree-children::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 16px;
      width: 1px;
      background: linear-gradient(180deg, #CBD5E1 0%, #E2E8F0 100%);
    }

    /* Hybrid View */
    .category-hybrid {
      background: white;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 40px rgba(14, 165, 233, 0.12);
      border: 1px solid #E0F2FE;
      animation: fadeIn 0.5s ease-out;
    }

    .hybrid-table {
      width: 100%;
      border-collapse: collapse;
    }

    .hybrid-table th {
      background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%);
      padding: 16px 20px;
      text-align: left;
      font-weight: 700;
      color: #0C4A6E;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      border-bottom: 2px solid #E0F2FE;
    }

    .hybrid-table td {
      padding: 14px 20px;
      border-bottom: 1px solid #F1F5F9;
    }

    .hybrid-row {
      transition: all 0.2s ease;
      animation: staggerFadeIn 0.3s ease-out both;
    }

    .hybrid-row:hover {
      background: linear-gradient(135deg, #F8FAFC 0%, #F0F9FF 100%);
    }

    .hybrid-row.selected {
      background: linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%);
    }

    .name-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .level-indicator {
      width: 4px;
      height: 24px;
      border-radius: 2px;
      flex-shrink: 0;
    }

    .path-cell {
      font-size: 12px;
      color: #64748B;
      max-width: 250px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      display: block;
    }

    /* List View */
    .category-list {
      background: white;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 40px rgba(14, 165, 233, 0.12);
      border: 1px solid #E0F2FE;
      animation: fadeIn 0.5s ease-out;
    }

    table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
    }

    th, td {
      padding: 16px 20px;
      text-align: left;
      border-bottom: 1px solid #E0F2FE;
    }

    th {
      background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%);
      font-weight: 700;
      color: #0C4A6E;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      position: sticky;
      top: 0;
      z-index: 10;
    }

    th.sortable {
      cursor: pointer;
      user-select: none;
      transition: background 0.2s ease;
    }

    th.sortable:hover {
      background: linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%);
    }

    .sort-indicator {
      margin-left: 6px;
      color: #0EA5E9;
    }

    tr {
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      animation: staggerFadeIn 0.3s ease-out both;
    }

    tr:hover {
      background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%);
    }

    tr.selected {
      background: linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%);
    }

    tr:last-child td { border-bottom: none; }

    .category-name-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .parent-name {
      font-size: 13px;
      color: #64748B;
      max-width: 150px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      display: inline-block;
      vertical-align: middle;
    }

    .actions {
      display: flex;
      gap: 8px;
    }

    /* Empty State */
    .empty-state {
      background: white;
      border-radius: 20px;
      padding: 60px 40px;
      text-align: center;
      box-shadow: 0 10px 40px rgba(14, 165, 233, 0.12);
      border: 1px solid #E0F2FE;
      animation: fadeIn 0.5s ease-out;
    }

    .empty-icon {
      font-size: 64px;
      margin-bottom: 20px;
      animation: pulse 2s infinite;
      display: inline-block;
    }

    .empty-state h3 {
      color: #0C4A6E;
      font-size: 22px;
      margin-bottom: 10px;
      font-weight: 700;
    }

    .empty-state p {
      color: #64748B;
      font-size: 15px;
      max-width: 400px;
      margin: 0 auto 24px;
    }

    /* Modal */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(12, 74, 110, 0.4);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.2s ease-out;
    }

    .modal {
      background: white;
      border-radius: 24px;
      width: 520px;
      max-width: 95vw;
      max-height: 90vh;
      overflow: auto;
      box-shadow: 0 25px 80px rgba(14, 165, 233, 0.3);
      animation: modalSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes modalSlideIn {
      from { opacity: 0; transform: scale(0.9) translateY(-30px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }

    .modal-small {
      width: 420px;
    }

    .modal-header {
      padding: 24px 28px;
      border-bottom: 1px solid #E0F2FE;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%);
      border-radius: 24px 24px 0 0;
      position: relative;
    }

    .modal-header::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 60px;
      height: 4px;
      background: linear-gradient(90deg, #0EA5E9, #0284C7);
      border-radius: 2px;
    }

    .modal-header h2 {
      margin: 0;
      font-size: 22px;
      color: #0C4A6E;
      font-weight: 700;
    }

    .close-btn {
      background: #F1F5F9;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #64748B;
      padding: 0;
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 10px;
      transition: all 0.2s ease;
    }

    .close-btn:hover {
      background: #FEE2E2;
      color: #DC2626;
      transform: rotate(90deg);
    }

    .modal-body {
      padding: 28px;
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 14px;
      padding: 20px 28px;
      border-top: 1px solid #E0F2FE;
      background: #F8FAFC;
      border-radius: 0 0 24px 24px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
      color: #334155;
      font-size: 14px;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
      width: 100%;
      padding: 14px 16px;
      border: 2px solid #E0F2FE;
      border-radius: 12px;
      font-size: 14px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      background: #F8FAFC;
      box-sizing: border-box;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #0EA5E9;
      background: white;
      box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.15);
    }

    .form-row {
      display: flex;
      gap: 16px;
    }

    .form-row .form-group {
      flex: 1;
    }

    .icon-input, .color-input {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .icon-input input {
      flex: 1;
    }

    .icon-preview {
      font-size: 24px;
      background: #F1F5F9;
      padding: 8px 12px;
      border-radius: 8px;
    }

    .color-input input[type="color"] {
      width: 48px;
      height: 48px;
      padding: 4px;
      border-radius: 10px;
      cursor: pointer;
    }

    .color-value {
      font-size: 13px;
      color: #64748B;
      font-family: monospace;
    }

    .delete-warning {
      color: #DC2626;
      font-size: 13px;
      margin-top: 8px;
    }

    /* Alerts */
    .alert {
      padding: 14px 20px;
      border-radius: 12px;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
      font-weight: 500;
    }

    .alert-error {
      background: #FEE2E2;
      color: #DC2626;
      border: 1px solid #FECACA;
    }

    .alert-warning {
      background: #FEF3C7;
      color: #D97706;
      border: 1px solid #FDE68A;
    }

    /* Loading */
    .loading {
      text-align: center;
      padding: 60px;
      color: #0EA5E9;
      font-size: 16px;
      font-weight: 500;
      background: white;
      border-radius: 20px;
      box-shadow: 0 10px 40px rgba(14, 165, 233, 0.12);
    }

    .loading::after {
      content: '';
      display: inline-block;
      width: 20px;
      height: 20px;
      border: 3px solid #E0F2FE;
      border-top-color: #0EA5E9;
      border-radius: 50%;
      margin-left: 10px;
      animation: spin 0.8s linear infinite;
      vertical-align: middle;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    /* Drag and Drop */
    .categories-page.dragover {
      background: rgba(14, 165, 233, 0.05);
    }

    .global-drop-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(14, 165, 233, 0.15);
      backdrop-filter: blur(4px);
      z-index: 100;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .drop-indicator {
      background: white;
      padding: 40px 60px;
      border-radius: 24px;
      text-align: center;
      box-shadow: 0 20px 60px rgba(14, 165, 233, 0.3);
      border: 3px dashed #0EA5E9;
    }

    .drop-icon {
      font-size: 64px;
      display: block;
      margin-bottom: 16px;
    }

    .drop-indicator p {
      color: #0C4A6E;
      font-size: 18px;
      font-weight: 600;
      margin: 0;
    }

    .drop-target {
      margin-top: 12px !important;
      color: #0284C7 !important;
      font-size: 14px !important;
    }

    .upload-progress-bar {
      background: white;
      border-radius: 12px;
      padding: 16px 24px;
      margin-bottom: 20px;
      box-shadow: 0 4px 15px rgba(14, 165, 233, 0.15);
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .progress-fill {
      height: 8px;
      background: linear-gradient(90deg, #0EA5E9 0%, #0284C7 100%);
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .upload-progress-bar span {
      color: #0C4A6E;
      font-weight: 600;
      white-space: nowrap;
    }

    .node-content.drag-over {
      background: linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%) !important;
      border: 2px dashed #0EA5E9;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
        gap: 16px;
        align-items: flex-start;
      }

      .filters-bar {
        flex-direction: column;
        align-items: stretch;
      }

      .search-box {
        max-width: 100%;
      }

      .view-options {
        flex-direction: column;
        align-items: stretch;
      }

      .view-toggle {
        justify-content: center;
      }

      .sort-controls {
        justify-content: center;
      }

      .breadcrumb-preview {
        display: none;
      }

      .category-tree,
      .category-list,
      .category-hybrid,
      .empty-state {
        border-radius: 16px;
      }
    }
  `]
})
export class CategoriesComponent implements OnInit {
  viewMode = signal<ViewMode>('hybrid');
  searchTerm = '';
  sortField = signal<SortField>('name');
  sortDirection = signal<SortDirection>('asc');
  showModal = signal(false);
  showDeleteModal = signal(false);
  editingCategory = signal<CategoryTreeNode | null>(null);
  categoryToDelete = signal<CategoryTreeNode | null>(null);
  selectedCategory = signal<CategoryTreeNode | null>(null);
  moveChildrenTo: number | null = null;

  categoryForm = {
    name: '',
    description: '',
    parentId: null as number | null,
    icon: '',
    color: '#0EA5E9',
    sortOrder: 0
  };

  // Drag and drop
  isDragOver = signal(false);
  hoveredCategory = signal<CategoryTreeNode | null>(null);
  uploading = signal(false);
  uploadProgress = signal(0);

  // Category path cache
  private categoryPaths = new Map<number, string>();
  private categoryLevels = new Map<number, number>();

  constructor(
    public categoryService: CategoryService,
    private documentService: DocumentService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  // Compute sorted and filtered categories
  sortedAndFilteredCategories(): Category[] {
    let categories = this.flatCategories();

    // Filter by search term
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      categories = categories.filter(c => 
        c.name.toLowerCase().includes(term) ||
        c.description?.toLowerCase().includes(term) ||
        this.getCategoryPath(c).toLowerCase().includes(term)
      );
    }

    // Sort
    const field = this.sortField();
    const direction = this.sortDirection();
    
    return [...categories].sort((a, b) => {
      let comparison = 0;
      
      switch (field) {
        case 'name':
          comparison = (a.name || '').localeCompare(b.name || '');
          break;
        case 'documentCount':
          comparison = (a.documentCount || 0) - (b.documentCount || 0);
          break;
        case 'sortOrder':
          comparison = (a.sortOrder || 0) - (b.sortOrder || 0);
          break;
        case 'createdAt':
          comparison = new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
          break;
      }
      
      return direction === 'asc' ? comparison : -comparison;
    });
  }

  // Drag and drop methods
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
    this.hoveredCategory.set(null);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      const category = this.hoveredCategory();
      this.uploadToCategory(files[0], category);
    }
    this.hoveredCategory.set(null);
  }

  onCategoryDragOver(event: DragEvent, category: CategoryTreeNode): void {
    event.preventDefault();
    event.stopPropagation();
    this.hoveredCategory.set(category);
  }

  onCategoryDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.hoveredCategory.set(null);
  }

  onCategoryDrop(event: DragEvent, category: CategoryTreeNode): void {
    event.preventDefault();
    event.stopPropagation();
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.uploadToCategory(files[0], category);
    }
    this.hoveredCategory.set(null);
  }

  uploadToCategory(file: File, category: CategoryTreeNode | null): void {
    this.uploading.set(true);
    this.uploadProgress.set(0);

    const progressInterval = setInterval(() => {
      const current = this.uploadProgress();
      if (current < 90) {
        this.uploadProgress.set(current + 10);
      }
    }, 200);

    this.documentService.uploadDocument(file, {
      categoryId: category ? category.id : undefined,
      status: 'draft'
    });

    setTimeout(() => {
      clearInterval(progressInterval);
      this.uploadProgress.set(100);
      setTimeout(() => {
        this.uploading.set(false);
        this.uploadProgress.set(0);
      }, 500);
    }, 2000);
  }

  loadCategories(): void {
    this.categoryService.getCategoryTree();
    this.updateCategoryPaths();
  }

  updateCategoryPaths(): void {
    this.categoryPaths.clear();
    this.categoryLevels.clear();
    
    const buildPaths = (nodes: CategoryTreeNode[], path: string, level: number): void => {
      for (const node of nodes) {
        const currentPath = path ? `${path} / ${node.name}` : node.name;
        this.categoryPaths.set(node.id, currentPath);
        this.categoryLevels.set(node.id, level);
        
        if (node.children && node.children.length > 0) {
          buildPaths(node.children, currentPath, level + 1);
        }
      }
    };
    
    buildPaths(this.categoryService.categoryTree(), '', 0);
  }

  filterCategories(): void {
    // Trigger reactive update
    this.sortedAndFilteredCategories();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.filterCategories();
  }

  sortCategories(): void {
    this.sortedAndFilteredCategories();
  }

  setSortField(field: SortField): void {
    if (this.sortField() === field) {
      this.toggleSortDirection();
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
  }

  toggleSortDirection(): void {
    this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
  }

  flatCategories(): Category[] {
    const categories = this.categoryService.flattenTree(this.categoryService.categoryTree());
    // Rebuild paths when flattening
    this.updateCategoryPaths();
    return categories;
  }

  getCategoryPath(category: Category): string {
    return this.categoryPaths.get(category.id) || category.name;
  }

  getCategoryLevel(categoryId: number): number {
    return this.categoryLevels.get(categoryId) || 0;
  }

  getLevelColor(level: number): string {
    const colors = [
      '#0EA5E9', // Level 0 - Blue
      '#10B981', // Level 1 - Green
      '#8B5CF6', // Level 2 - Purple
      '#F59E0B', // Level 3 - Amber
      '#EC4899', // Level 4 - Pink
      '#06B6D4', // Level 5 - Cyan
    ];
    return colors[level % colors.length];
  }

  getLevelArray(level: number): number[] {
    return Array(level).fill(0);
  }

  toggleExpand(category: CategoryTreeNode): void {
    this.categoryService.toggleExpand(category.id);
  }

  selectCategory(category: CategoryTreeNode): void {
    this.selectedCategory.set(category);
  }

  getParentName(parentId: number | null | undefined): string {
    if (!parentId) return '';
    return this.categoryPaths.get(parentId) || '';
  }

  copyPath(category: CategoryTreeNode): void {
    const path = this.getCategoryPath(category);
    navigator.clipboard.writeText(path).then(() => {
      // Could add toast notification here
    });
  }

  formatDate(dateString: string | Date): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  openCreateModal(parent?: CategoryTreeNode): void {
    this.editingCategory.set(null);
    this.categoryForm = {
      name: '',
      description: '',
      parentId: parent?.id || null,
      icon: '',
      color: '#0EA5E9',
      sortOrder: 0
    };
    this.showModal.set(true);
  }

  openEditModal(category: CategoryTreeNode): void {
    this.editingCategory.set(category);
    this.categoryForm = {
      name: category.name,
      description: category.description || '',
      parentId: category.parentId || null,
      icon: category.icon || '',
      color: category.color || '#0EA5E9',
      sortOrder: category.sortOrder || 0
    };
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingCategory.set(null);
  }

  saveCategory(): void {
    const formData = this.categoryForm;
    
    if (!formData.name.trim()) {
      return;
    }

    if (this.editingCategory()) {
      this.categoryService.updateCategory(this.editingCategory()!.id, {
        name: formData.name,
        description: formData.description || undefined,
        parentId: formData.parentId || undefined,
        icon: formData.icon || undefined,
        color: formData.color || undefined,
        sortOrder: formData.sortOrder || undefined
      });
    } else {
      this.categoryService.createCategory({
        name: formData.name,
        description: formData.description || undefined,
        parentId: formData.parentId || undefined,
        icon: formData.icon || undefined,
        color: formData.color || undefined,
        sortOrder: formData.sortOrder || undefined
      });
    }

    this.closeModal();
  }

  confirmDelete(category: CategoryTreeNode): void {
    this.categoryToDelete.set(category);
    this.moveChildrenTo = null;
    this.showDeleteModal.set(true);
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.categoryToDelete.set(null);
  }

  deleteCategory(): void {
    const category = this.categoryToDelete();
    if (category) {
      this.categoryService.deleteCategory(category.id, this.moveChildrenTo || undefined);
      this.closeDeleteModal();
    }
  }
}
