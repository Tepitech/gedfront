import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SearchService, SearchResult } from '../../core/services/search.service';
import { CategoryService } from '../../core/services/category.service';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="search-page">
      <div class="page-header">
        <h1>🔍 Recherche</h1>
      </div>

      <!-- Search Form -->
      <div class="search-container">
        <div class="search-box">
          <input 
            type="text" 
            [(ngModel)]="searchQuery"
            (keyup.enter)="performSearch()"
            placeholder="Rechercher dans les documents..."
            class="search-input"
          >
          <button class="btn-search" (click)="performSearch()">
            🔍 Rechercher
          </button>
        </div>

        <!-- Filters -->
        <div class="filters-section">
          <button class="btn-filter-toggle" (click)="showFilters = !showFilters">
            ⚙️ Filtres {{ hasActiveFilters() ? '(actifs)' : '' }}
          </button>
          
          @if (showFilters) {
            <div class="filters-panel">
              <div class="filter-row">
                <div class="filter-group">
                  <label>Type de fichier</label>
                  <select [(ngModel)]="filters.type" class="filter-select">
                    <option value="">Tous les types</option>
                    <option value="pdf">PDF</option>
                    <option value="doc">Word</option>
                    <option value="xls">Excel</option>
                    <option value="image">Image</option>
                  </select>
                </div>
                
                <div class="filter-group">
                  <label>Catégorie</label>
                  <select [(ngModel)]="filters.categoryId" class="filter-select">
                    <option [ngValue]="null">Toutes les catégories</option>
                    @for (cat of categories(); track cat.id) {
                      <option [value]="cat.id">{{ cat.name }}</option>
                    }
                  </select>
                </div>
                
                <div class="filter-group">
                  <label>Statut</label>
                  <select [(ngModel)]="filters.status" class="filter-select">
                    <option value="">Tous les statuts</option>
                    <option value="draft">Brouillon</option>
                    <option value="pending">En attente</option>
                    <option value="approved">Approuvé</option>
                    <option value="rejected">Rejeté</option>
                  </select>
                </div>
              </div>
              
              <div class="filter-row">
                <div class="filter-group">
                  <label>Date de création</label>
                  <div class="date-range">
                    <input type="date" [(ngModel)]="filters.dateFrom" class="date-input" placeholder="Du">
                    <span>à</span>
                    <input type="date" [(ngModel)]="filters.dateTo" class="date-input" placeholder="Au">
                  </div>
                </div>
                
                <div class="filter-group">
                  <label>Taille</label>
                  <div class="size-range">
                    <input type="number" [(ngModel)]="filters.sizeMin" class="size-input" placeholder="Min (KB)">
                    <span>à</span>
                    <input type="number" [(ngModel)]="filters.sizeMax" class="size-input" placeholder="Max (KB)">
                  </div>
                </div>
              </div>
              
              <div class="filter-actions">
                <button class="btn-apply" (click)="performSearch()">Appliquer</button>
                <button class="btn-clear" (click)="clearFilters()">Effacer</button>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Results -->
      <div class="results-section">
        @if (loading()) {
          <div class="loading">Recherche en cours...</div>
        } @else if (searchPerformed()) {
          <div class="results-header">
            <p class="results-count">
              {{ total() }} résultat(s) trouvé(s) en {{ queryTime() }}s
            </p>
          </div>
          
          @if (results().length > 0) {
            <div class="results-list">
              @for (result of results(); track result.id) {
                <div class="result-card">
                  <div class="result-icon">
                    {{ getDocIcon(result.originalName) }}
                  </div>
                  <div class="result-info">
                    <h3>
                      <a [routerLink]="['/documents', result.id]">{{ result.title }}</a>
                    </h3>
                    <p class="result-meta">
                      <span class="result-path">{{ result.originalName }}</span>
                      @if (result.category) {
                        <span class="result-category">• {{ result.category }}</span>
                      }
                    </p>
                    @if (result.excerpt) {
                      <p class="result-excerpt">{{ result.excerpt }}</p>
                    }
                    <p class="result-date">
                      Créé le {{ formatDateStatic(result.createdAt) }}
                      @if (result.score !== undefined) {
                        <span class="result-score">Score: {{ result.score }}%</span>
                      }
                    </p>
                  </div>
                  <div class="result-actions">
                    <a [routerLink]="['/documents', result.id]" class="btn-view" title="Voir">
                      👁️
                    </a>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="no-results">
              <span class="no-results-icon">🔍</span>
              <h3>Aucun résultat trouvé</h3>
              <p>Essayez avec d'autres mots-clés ou modifiez les filtres</p>
            </div>
          }
        } @else {
          <div class="search-tips">
            <h3>💡 Conseils de recherche</h3>
            <ul>
              <li>Utilisez des mots-clés précis pour affiner vos résultats</li>
              <li>Les filtres peuvent être combinés pour une recherche plus ciblée</li>
              <li>La recherche porte sur le titre, le contenu OCR et les métadonnées</li>
            </ul>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .search-page { padding: 32px; animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    
    .page-header h1 { margin: 0 0 24px; color: #0C4A6E; font-size: 32px; font-weight: 700; }
    
    .search-container { background: white; border-radius: 16px; padding: 24px; box-shadow: 0 4px 20px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; margin-bottom: 24px; }
    
    .search-box { display: flex; gap: 16px; margin-bottom: 20px; }
    .search-input { flex: 1; padding: 16px 20px; border: 2px solid #E0F2FE; border-radius: 12px; font-size: 16px; transition: all 0.3s; }
    .search-input:focus { outline: none; border-color: #0EA5E9; box-shadow: 0 0 0 4px rgba(14,165,233,0.1); }
    .btn-search { padding: 16px 32px; background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; border: none; border-radius: 12px; font-weight: 600; cursor: pointer; transition: all 0.3s; }
    .btn-search:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(14,165,233,0.4); }
    
    .btn-filter-toggle { padding: 12px 20px; background: #F1F5F9; border: none; border-radius: 10px; cursor: pointer; font-weight: 500; color: #475569; }
    .btn-filter-toggle:hover { background: #E0F2FE; color: #0EA5E9; }
    
    .filters-panel { margin-top: 16px; padding: 20px; background: #F8FAFC; border-radius: 12px; animation: slideDown 0.3s ease-out; }
    @keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
    
    .filter-row { display: flex; gap: 20px; margin-bottom: 16px; flex-wrap: wrap; }
    .filter-group { flex: 1; min-width: 200px; }
    .filter-group label { display: block; margin-bottom: 8px; color: #64748B; font-size: 13px; font-weight: 500; }
    .filter-select, .date-input, .size-input { width: 100%; padding: 10px 14px; border: 2px solid #E0F2FE; border-radius: 8px; font-size: 14px; background: white; }
    .date-range, .size-range { display: flex; align-items: center; gap: 8px; }
    .date-range span, .size-range span { color: #64748B; }
    .date-input, .size-input { width: auto; flex: 1; }
    
    .filter-actions { display: flex; gap: 12px; justify-content: flex-end; }
    .btn-apply, .btn-clear { padding: 10px 20px; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
    .btn-apply { background: #0EA5E9; color: white; }
    .btn-clear { background: #E5E7EB; color: #374151; }
    .btn-apply:hover { background: #0284C7; }
    .btn-clear:hover { background: #D1D5DB; }
    
    .results-section { background: white; border-radius: 16px; padding: 24px; box-shadow: 0 4px 20px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; }
    .results-count { color: #64748B; margin-bottom: 20px; }
    
    .results-list { display: flex; flex-direction: column; gap: 16px; }
    .result-card { display: flex; gap: 16px; padding: 20px; background: white; border: 1px solid #E0F2FE; border-radius: 12px; transition: all 0.3s; }
    .result-card:hover { border-color: #0EA5E9; box-shadow: 0 4px 15px rgba(14,165,233,0.1); transform: translateY(-2px); }
    .result-icon { font-size: 40px; width: 60px; height: 60px; display: flex; align-items: center; justify-content: center; background: #E0F2FE; border-radius: 12px; }
    .result-info { flex: 1; min-width: 0; }
    .result-info h3 { margin: 0 0 8px; }
    .result-info h3 a { color: #0EA5E9; text-decoration: none; font-size: 18px; }
    .result-info h3 a:hover { text-decoration: underline; }
    .result-meta { color: #64748B; margin: 0 0 8px; font-size: 14px; }
    .result-excerpt { color: #374151; margin: 8px 0; font-size: 14px; background: #F8FAFC; padding: 12px; border-radius: 8px; }
    .result-date { color: #94A3B8; font-size: 13px; margin: 0; }
    .result-score { margin-left: 12px; color: #10B981; font-weight: 600; }
    .result-actions { display: flex; align-items: center; }
    .btn-view { padding: 10px 14px; background: #F1F5F9; border-radius: 8px; text-decoration: none; transition: all 0.2s; }
    .btn-view:hover { background: #0EA5E9; }
    
    .no-results { text-align: center; padding: 60px 20px; }
    .no-results-icon { font-size: 60px; display: block; margin-bottom: 16px; }
    .no-results h3 { color: #0C4A6E; margin: 0 0 8px; }
    .no-results p { color: #64748B; }
    
    .search-tips { padding: 40px; text-align: center; background: #F8FAFC; border-radius: 16px; }
    .search-tips h3 { color: #0C4A6E; margin-bottom: 16px; }
    .search-tips ul { list-style: none; padding: 0; color: #64748B; }
    .search-tips li { padding: 8px 0; }
    
    .loading { text-align: center; padding: 60px; color: #64748B; }
  `]
})
export class SearchComponent implements OnInit {
  searchQuery = '';
  showFilters = false;
  searchPerformed = signal(false);
  
  filters = {
    type: '',
    categoryId: null as number | null,
    status: '',
    dateFrom: '',
    dateTo: '',
    sizeMin: null as number | null,
    sizeMax: null as number | null
  };

  constructor(
    private searchService: SearchService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.categoryService.getCategoryTree();
    
    // Check for query params
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) {
      this.searchQuery = q;
      this.performSearch();
    }
  }

  results = () => this.searchService.results();
  total = () => this.searchService.total();
  queryTime = () => this.searchService.queryTime();
  loading = () => this.searchService.loading();
  categories = () => this.categoryService.categories();

  hasActiveFilters(): boolean {
    return !!(this.filters.type || this.filters.categoryId || this.filters.status || 
             this.filters.dateFrom || this.filters.dateTo || 
             this.filters.sizeMin || this.filters.sizeMax);
  }

performSearch(): void {
    this.searchPerformed.set(true);
    
    const params: any = {};
    if (this.searchQuery) params.search = this.searchQuery;
    if (this.filters.type) params.type = this.filters.type;
    if (this.filters.categoryId) params.categoryId = this.filters.categoryId;
    if (this.filters.status) params.status = this.filters.status;
    if (this.filters.dateFrom) params.dateFrom = this.filters.dateFrom;
    if (this.filters.dateTo) params.dateTo = this.filters.dateTo;
    if (this.filters.sizeMin) params.sizeMin = this.filters.sizeMin * 1024;
    if (this.filters.sizeMax) params.sizeMax = this.filters.sizeMax * 1024;

    this.searchService.search(params);
  }

  clearFilters(): void {
    this.filters = {
      type: '',
      categoryId: null,
      status: '',
      dateFrom: '',
      dateTo: '',
      sizeMin: null,
      sizeMax: null
    };
    this.performSearch();
  }

  getDocIcon(filename: string): string {
    if (!filename) return '📄';
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    if (ext === 'pdf') return '📕';
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return '🖼️';
    if (ext.includes('doc')) return '📘';
    if (ext.includes('xls')) return '📗';
    if (ext.includes('ppt')) return '📙';
    if (ext === 'txt') return '📝';
    return '📄';
  }

  formatDate = (date: string | Date): string => {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  formatDateStatic = (date: string | Date): string => {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
}
