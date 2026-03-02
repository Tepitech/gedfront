import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DocumentService } from '../../../core/services/document.service';
import { CategoryService, CategoryTreeNode } from '../../../core/services/category.service';

@Component({
  selector: 'app-document-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="upload-page">
      <div class="page-header">
        <h1>📤 Uploader un document</h1>
      </div>

      <div class="upload-container">
        <div class="upload-zone" 
          [class.dragover]="isDragOver()"
          (dragover)="onDragOver($event)"
          (dragleave)="onDragLeave($event)"
          (drop)="onDrop($event)"
        >
          @if (!selectedFile()) {
            <div class="upload-content">
              <span class="upload-icon">📁</span>
              <p>Glissez-déposez vos fichiers ici</p>
              <span class="upload-separator">ou</span>
              <label class="btn-browse">
                Parcourir
                <input type="file" (change)="onFileSelected($event)" hidden>
              </label>
              <p class="upload-hint">PDF, Word, Excel, Images (max 100MB)</p>
            </div>
          } @else {
            <div class="file-preview">
              <span class="file-icon">📄</span>
              <div class="file-info">
                <span class="file-name">{{ selectedFile()?.name }}</span>
                <span class="file-size">{{ formatSize(selectedFile()?.size || 0) }}</span>
              </div>
              <button class="btn-remove" (click)="removeFile()">✕</button>
            </div>
          }
        </div>

        <form (ngSubmit)="onSubmit()" class="upload-form">
          <div class="form-group">
            <label for="title">Titre du document</label>
            <input 
              type="text" 
              id="title" 
              [(ngModel)]="title" 
              name="title"
              placeholder="Titre de votre document"
            >
          </div>

          <div class="form-group">
            <label for="category">Catégorie</label>
            @if (categoryService.loading()) {
              <select id="category" disabled>
                <option value="">Chargement des catégories...</option>
              </select>
            } @else if (categoryOptions().length === 0) {
              <select id="category" [(ngModel)]="categoryId" name="category">
                <option value="">Aucune catégorie disponible</option>
              </select>
            } @else {
              <select id="category" [(ngModel)]="categoryId" name="category">
                <option value="">Sélectionner une catégorie</option>
                @for (cat of categoryOptions(); track cat.id) {
                  <option [value]="cat.id">{{ cat.name }}</option>
                }
              </select>
            }
          </div>

          <div class="form-group">
            <label>Tags</label>
            <div class="tags-select">
              @for (tag of availableTags; track tag.id) {
                <button 
                  type="button"
                  class="tag-btn"
                  [class.selected]="selectedTags().includes(tag.id)"
                  [style.border-color]="selectedTags().includes(tag.id) ? tag.color : ''"
                  [style.background-color]="selectedTags().includes(tag.id) ? tag.color + '20' : ''"
                  (click)="toggleTag(tag.id)"
                >
                  {{ tag.name }}
                </button>
              }
            </div>
          </div>

          <div class="form-group">
            <label for="status">Statut</label>
            <select id="status" [(ngModel)]="status" name="status">
              <option value="draft">Brouillon</option>
              <option value="pending">Soumettre pour validation</option>
              <option value="approved">Approuvé</option>
              <option value="rejected">Rejeté</option>
              <option value="archived">Archivé</option>
            </select>
          </div>

          @if (error()) {
            <div class="error-message">{{ error() }}</div>
          }

          @if (success()) {
            <div class="success-message">{{ success() }}</div>
          }

          <div class="form-actions">
            <button type="button" class="btn-cancel" (click)="cancel()">Annuler</button>
            <button type="submit" [disabled]="!selectedFile() || uploading()" class="btn-submit">
              @if (uploading()) {
                <span class="spinner"></span>
              } @else {
                Uploader
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .upload-page {
      padding: 32px;
      max-width: 800px;
      margin: 0 auto;
    }

    .page-header h1 {
      margin: 0 0 24px 0;
      color: #0C4A6E;
    }

    .upload-container {
      background: white;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 4px 15px rgba(14, 165, 233, 0.1);
    }

    .upload-zone {
      border: 3px dashed #E0F2FE;
      border-radius: 12px;
      padding: 48px;
      text-align: center;
      transition: all 0.3s;
      margin-bottom: 32px;
      background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%);
    }

    .upload-zone.dragover {
      border-color: #0EA5E9;
      background: #E0F2FE;
    }

    .upload-icon {
      font-size: 64px;
      display: block;
      margin-bottom: 16px;
    }

    .upload-content p {
      color: #64748B;
      margin: 8px 0;
    }

    .upload-separator {
      color: #94A3B8;
      font-size: 14px;
    }

    .btn-browse {
      display: inline-block;
      padding: 10px 24px;
      background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%);
      color: white;
      border-radius: 8px;
      cursor: pointer;
      margin: 16px 0;
      font-weight: 500;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .btn-browse:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4);
    }

    .upload-hint {
      font-size: 12px;
      color: #94A3B8;
    }

    .file-preview {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background: #F0F9FF;
      border-radius: 8px;
    }

    .file-icon {
      font-size: 32px;
    }

    .file-info {
      flex: 1;
      text-align: left;
    }

    .file-name {
      display: block;
      font-weight: 500;
      color: #0C4A6E;
    }

    .file-size {
      font-size: 14px;
      color: #64748B;
    }

    .btn-remove {
      padding: 8px;
      background: #FEE2E2;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      color: #DC2626;
    }

    .form-group {
      margin-bottom: 24px;
    }

    .form-group label {
      display: block;
      font-weight: 500;
      color: #334155;
      margin-bottom: 8px;
    }

    .form-group input,
    .form-group select {
      width: 100%;
      padding: 12px 16px;
      border: 2px solid #E0F2FE;
      border-radius: 8px;
      font-size: 16px;
      box-sizing: border-box;
      transition: border-color 0.2s;
    }

    .form-group input:focus,
    .form-group select:focus {
      outline: none;
      border-color: #0EA5E9;
    }

    .tags-select {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .tag-btn {
      padding: 6px 14px;
      border: 2px solid #E0F2FE;
      border-radius: 20px;
      background: white;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s;
    }

    .tag-btn.selected {
      background-color: rgba(14, 165, 233, 0.15);
      transform: scale(1.05);
    }

    .error-message {
      background: #FEE2E2;
      color: #DC2626;
      font-weight: 500;
      padding: 12px;
      border-radius: 8px;
      margin-bottom: 20px;
    }

    .success-message {
      background: #D1FAE5;
      color: #059669;
      padding: 12px;
      border-radius: 8px;
      margin-bottom: 20px;
    }

    .form-actions {
      display: flex;
      gap: 16px;
      justify-content: flex-end;
    }

    .btn-cancel {
      padding: 12px 24px;
      background: #E0F2FE;
      color: #0284C7;
      border: none;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;
    }

    .btn-cancel:hover {
      background: #BAE6FD;
    }

    .btn-submit {
      padding: 12px 32px;
      background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .btn-submit:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4);
    }

    .btn-submit:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .spinner {
      display: inline-block;
      width: 20px;
      height: 20px;
      border: 2px solid rgba(255,255,255,0.3);
      border-radius: 50%;
      border-top-color: white;
      animation: spin 1s ease-in-out infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class DocumentUploadComponent implements OnInit {
  selectedFile = signal<File | null>(null);
  isDragOver = signal(false);
  uploading = signal(false);
  categoriesLoading = signal(true);
  error = signal('');
  success = signal('');

  title = '';
  categoryId = '';
  status = 'draft';
  selectedTags = signal<number[]>([]);

  // Use computed signal that derives from the service's categories signal
  categories = computed(() => this.documentService.categories());
  
  // Computed signal for hierarchical category options
  categoryOptions = computed(() => this.categoryService.getCategoryOptions());
  
  availableTags = [
    { id: 1, name: 'Important', color: '#dc3545' },
    { id: 2, name: 'Urgent', color: '#fd7e14' },
    { id: 3, name: 'Confidentiel', color: '#6f42c1' },
    { id: 4, name: 'En cours', color: '#0dcaf0' },
    { id: 5, name: 'Terminé', color: '#198754' }
  ];

  constructor(
    private documentService: DocumentService,
    public categoryService: CategoryService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Load categories when component initializes
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoriesLoading.set(true);
    this.documentService.getCategories();
    this.categoryService.getCategoryTree();
    
    // Wait for categories to be loaded by checking the service signal
    // The computed signal will automatically update when the service's signal changes
    // Check if categories are loaded after a reasonable delay
    setTimeout(() => {
      const cats = this.categoryService.categoryTree();
      if (cats && cats.length > 0) {
        this.categoriesLoading.set(false);
      } else {
        // Try again after another delay if still loading
        setTimeout(() => {
          this.categoriesLoading.set(false);
        }, 1000);
      }
    }, 500);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.selectedFile.set(files[0]);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile.set(input.files[0]);
    }
  }

  removeFile(): void {
    this.selectedFile.set(null);
  }

  toggleTag(tagId: number): void {
    const current = this.selectedTags();
    if (current.includes(tagId)) {
      this.selectedTags.set(current.filter(id => id !== tagId));
    } else {
      this.selectedTags.set([...current, tagId]);
    }
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  cancel(): void {
    this.router.navigate(['/documents']);
  }

  onSubmit(): void {
    const file = this.selectedFile();
    if (!file) return;

    this.uploading.set(true);
    this.error.set('');
    this.success.set('');

    this.documentService.uploadDocument(file, {
      title: this.title || undefined,
      categoryId: this.categoryId ? Number(this.categoryId) : undefined,
      tags: this.selectedTags(),
      status: this.status
    });

    setTimeout(() => {
      this.uploading.set(false);
      this.success.set('Document uploadé avec succès!');
      setTimeout(() => {
        this.router.navigate(['/documents']);
      }, 1500);
    }, 2000);
  }
}
