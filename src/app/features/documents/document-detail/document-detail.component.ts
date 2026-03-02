import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DocumentService } from '../../../core/services/document.service';
import { Document, DocumentVersion } from '../../../core/models/document.model';

@Component({
  selector: 'app-document-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="document-detail-page">
      @if (loading()) {
        <div class="loading">Chargement...</div>
      } @else if (document()) {
        <div class="page-header">
          <div class="header-left">
            <button class="btn-back" (click)="goBack()">
              ← Retour
            </button>
            <h1>{{ document()!.title }}</h1>
          </div>
          <div class="header-actions">
            <button class="btn-secondary" (click)="downloadDocument()">
              ⬇️ Télécharger
            </button>
            <button class="btn-secondary" (click)="toggleEditMode()">
              ✏️ Modifier
            </button>
            @if (canApprove()) {
              <button class="btn-success" (click)="approveDocument()">
                ✅ Approuver
              </button>
              <button class="btn-danger" (click)="showRejectModal = true">
                ❌ Rejeter
              </button>
            }
          </div>
        </div>

        <div class="content-grid">
          <!-- Preview Section -->
          <div class="preview-section">
            <div class="preview-container">
              @if (isImage()) {
                <img [src]="previewUrl()" [alt]="document()!.title" class="preview-image">
              } @else if (isPdf()) {
                <iframe [src]="previewUrl()" class="preview-pdf"></iframe>
              } @else {
                <div class="preview-placeholder">
                  <span class="file-icon">{{ getFileIcon() }}</span>
                  <p>Prévisualisation non disponible</p>
                  <button class="btn-primary" (click)="downloadDocument()">
                    Télécharger le fichier
                  </button>
                </div>
              }
            </div>
          </div>

          <!-- Details Section -->
          <div class="details-section">
            <div class="detail-card">
              <h3>Informations générales</h3>
              
              @if (editMode()) {
                <div class="edit-form">
                  <div class="form-group">
                    <label>Titre</label>
                    <input type="text" [(ngModel)]="editTitle" class="form-input">
                  </div>
                  <div class="form-group">
                    <label>Catégorie</label>
                    <select [(ngModel)]="editCategoryId" class="form-select">
                      <option [ngValue]="null">Aucune</option>
                      @for (cat of categories(); track cat.id) {
                        <option [value]="cat.id">{{ cat.name }}</option>
                      }
                    </select>
                  </div>
                  <div class="form-actions">
                    <button class="btn-primary" (click)="saveChanges()">Enregistrer</button>
                    <button class="btn-secondary" (click)="toggleEditMode()">Annuler</button>
                  </div>
                </div>
              } @else {
                <div class="detail-row">
                  <span class="label">Titre:</span>
                  <span class="value">{{ document()!.title }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Nom original:</span>
                  <span class="value">{{ document()!.originalName }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Type:</span>
                  <span class="value">{{ document()!.mimeType }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Taille:</span>
                  <span class="value">{{ formatSize(document()!.size) }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Catégorie:</span>
                  <span class="value">{{ document()!.category?.name || 'Non classé' }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Statut:</span>
                  <span class="status-badge" [class]="'status-' + document()!.status">
                    {{ getStatusLabel(document()!.status) }}
                  </span>
                </div>
                <div class="detail-row">
                  <span class="label">Créé le:</span>
                  <span class="value">{{ formatDate(document()!.createdAt) }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Modifié le:</span>
                  <span class="value">{{ formatDate(document()!.updatedAt) }}</span>
                </div>
              }
            </div>

            <!-- Tags -->
            <div class="detail-card">
              <h3>Tags</h3>
              <div class="tags-list">
                @for (tag of document()!.tags || []; track tag.id) {
                  <span class="tag" [style.backgroundColor]="tag.color">
                    {{ tag.name }}
                  </span>
                } @empty {
                  <p class="no-tags">Aucun tag</p>
                }
              </div>
            </div>

            <!-- Versions -->
            <div class="detail-card">
              <h3>
                Versions
                <button class="btn-add" (click)="showVersionModal = true" title="Nouvelle version">
                  ➕
                </button>
              </h3>
              <div class="versions-list">
                @for (version of versions(); track version.id) {
                  <div class="version-item">
                    <div class="version-info">
                      <span class="version-number">v{{ version.versionNumber }}</span>
                      <span class="version-date">{{ formatDate(version.createdAt) }}</span>
                      <span class="version-size">{{ formatSize(version.size) }}</span>
                    </div>
                    <div class="version-actions">
                      <button class="btn-icon" (click)="downloadVersion(version)" title="Télécharger">
                        ⬇️
                      </button>
                      <button class="btn-icon" (click)="restoreVersion(version)" title="Restaurer">
                        ↩️
                      </button>
                    </div>
                  </div>
                } @empty {
                  <p class="no-versions">Aucune version</p>
                }
              </div>
            </div>
          </div>
        </div>
      } @else {
        <div class="error-state">
          <span class="error-icon">❌</span>
          <p>Document non trouvé</p>
          <a routerLink="/documents" class="btn-primary">Retour aux documents</a>
        </div>
      }

      <!-- Reject Modal -->
      @if (showRejectModal) {
        <div class="modal-overlay" (click)="showRejectModal = false">
          <div class="modal" (click)="$event.stopPropagation()">
            <h2>Rejeter le document</h2>
            <div class="form-group">
              <label>Raison du rejet</label>
              <textarea [(ngModel)]="rejectReason" class="form-textarea" rows="4" 
                placeholder="Veuillez indiquer la raison du rejet..."></textarea>
            </div>
            <div class="modal-actions">
              <button class="btn-danger" (click)="confirmReject()">Confirmer le rejet</button>
              <button class="btn-secondary" (click)="showRejectModal = false">Annuler</button>
            </div>
          </div>
        </div>
      }

      <!-- New Version Modal -->
      @if (showVersionModal) {
        <div class="modal-overlay" (click)="showVersionModal = false">
          <div class="modal" (click)="$event.stopPropagation()">
            <h2>Nouvelle version</h2>
            <div class="form-group">
              <label>Fichier</label>
              <input type="file" (change)="onFileSelected($event)" class="form-input">
            </div>
            <div class="form-group">
              <label>Description des changements</label>
              <textarea [(ngModel)]="versionDescription" class="form-textarea" rows="3"
                placeholder="Décrivez les changements..."></textarea>
            </div>
            <div class="modal-actions">
              <button class="btn-primary" (click)="uploadNewVersion()">Uploader</button>
              <button class="btn-secondary" (click)="showVersionModal = false">Annuler</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .document-detail-page { padding: 32px; animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; flex-wrap: wrap; gap: 16px; }
    .header-left { display: flex; align-items: center; gap: 16px; }
    .btn-back { padding: 10px 16px; background: #F1F5F9; border: none; border-radius: 8px; cursor: pointer; color: #475569; font-weight: 500; transition: all 0.2s; }
    .btn-back:hover { background: #E0F2FE; color: #0EA5E9; }
    .page-header h1 { margin: 0; color: #0C4A6E; font-size: 28px; font-weight: 700; }
    .header-actions { display: flex; gap: 12px; flex-wrap: wrap; }
    
    .btn-primary, .btn-secondary, .btn-success, .btn-danger { padding: 12px 20px; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.3s; }
    .btn-primary { background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; }
    .btn-secondary { background: #F1F5F9; color: #475569; }
    .btn-success { background: linear-gradient(135deg, #10B981, #059669); color: white; }
    .btn-danger { background: linear-gradient(135deg, #EF4444, #DC2626); color: white; }
    .btn-primary:hover, .btn-success:hover, .btn-danger:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(0,0,0,0.2); }
    
    .content-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; }
    @media (max-width: 1024px) { .content-grid { grid-template-columns: 1fr; } }
    
    .preview-section { background: white; border-radius: 16px; padding: 20px; box-shadow: 0 4px 20px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; }
    .preview-container { width: 100%; height: 500px; display: flex; align-items: center; justify-content: center; background: #F8FAFC; border-radius: 12px; overflow: hidden; }
    .preview-image { max-width: 100%; max-height: 100%; object-fit: contain; }
    .preview-pdf { width: 100%; height: 100%; border: none; }
    .preview-placeholder { text-align: center; padding: 40px; }
    .file-icon { font-size: 80px; display: block; margin-bottom: 20px; }
    .preview-placeholder p { color: #64748B; margin-bottom: 20px; }
    
    .details-section { display: flex; flex-direction: column; gap: 20px; }
    .detail-card { background: white; border-radius: 16px; padding: 20px; box-shadow: 0 4px 20px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; }
    .detail-card h3 { margin: 0 0 16px; color: #0C4A6E; font-size: 18px; font-weight: 600; display: flex; justify-content: space-between; align-items: center; }
    .btn-add { background: none; border: none; font-size: 18px; cursor: pointer; color: #0EA5E9; }
    
    .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #E0F2FE; }
    .detail-row:last-child { border-bottom: none; }
    .label { color: #64748B; font-weight: 500; }
    .value { color: #0C4A6E; font-weight: 600; }
    .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
    .status-draft { background: #E0F2FE; color: #0284C7; }
    .status-pending { background: #FEF3C7; color: #D97706; }
    .status-approved { background: #D1FAE5; color: #059669; }
    .status-rejected { background: #FEE2E2; color: #DC2626; }
    .status-archived { background: #E5E7EB; color: #374151; }
    
    .tags-list { display: flex; flex-wrap: wrap; gap: 8px; }
    .tag { padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 600; color: white; }
    .no-tags, .no-versions { color: #64748B; text-align: center; padding: 20px; }
    
    .versions-list { display: flex; flex-direction: column; gap: 12px; }
    .version-item { display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #F8FAFC; border-radius: 10px; }
    .version-info { display: flex; gap: 12px; align-items: center; }
    .version-number { font-weight: 700; color: #0EA5E9; }
    .version-date { color: #64748B; font-size: 13px; }
    .version-size { color: #64748B; font-size: 13px; }
    .version-actions { display: flex; gap: 8px; }
    .btn-icon { padding: 8px; background: white; border: 1px solid #E0F2FE; border-radius: 8px; cursor: pointer; transition: all 0.2s; }
    .btn-icon:hover { background: #0EA5E9; }
    
    .edit-form .form-group { margin-bottom: 16px; }
    .edit-form label { display: block; margin-bottom: 8px; color: #64748B; font-weight: 500; }
    .form-input, .form-select, .form-textarea { width: 100%; padding: 12px; border: 2px solid #E0F2FE; border-radius: 10px; font-size: 14px; transition: all 0.3s; }
    .form-input:focus, .form-select:focus, .form-textarea:focus { outline: none; border-color: #0EA5E9; }
    .form-actions { display: flex; gap: 12px; }
    
    .loading, .error-state { text-align: center; padding: 80px 40px; }
    .error-icon { font-size: 60px; display: block; margin-bottom: 20px; }
    
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: white; border-radius: 20px; padding: 32px; max-width: 500px; width: 90%; animation: slideUp 0.3s ease-out; }
    @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    .modal h2 { margin: 0 0 24px; color: #0C4A6E; }
    .modal-actions { display: flex; gap: 12px; margin-top: 24px; }
  `]
})
export class DocumentDetailComponent implements OnInit {
  document = signal<Document | null>(null);
  versions = signal<DocumentVersion[]>([]);
  categories = signal<any[]>([]);
  loading = signal(false);
  editMode = signal(false);
  showRejectModal = false;
  showVersionModal = false;
  
  editTitle = '';
  editCategoryId: number | null = null;
  rejectReason = '';
  versionDescription = '';
  selectedVersionFile: File | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private documentService: DocumentService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadDocument(+id);
    }
  }

  loadDocument(id: number): void {
    this.loading.set(true);
    this.documentService.getDocumentById(id);
    
    setTimeout(() => {
      const docs = this.documentService.documents();
      if (docs.length > 0) {
        this.document.set(docs[0]);
        this.editTitle = docs[0].title;
        this.editCategoryId = docs[0].categoryId || null;
        this.loadVersions(id);
      }
      this.categories.set(this.documentService.categories());
      this.loading.set(false);
    }, 500);
  }

  loadVersions(documentId: number): void {
    // Mock versions - in real app would call API
    this.versions.set(this.document()?.versions || []);
  }

  previewUrl(): string {
    const doc = this.document();
    if (!doc) return '';
    return this.documentService.previewDocument(doc.id);
  }

  isImage(): boolean {
    const doc = this.document();
    if (!doc) return false;
    return doc.mimeType.startsWith('image/');
  }

  isPdf(): boolean {
    const doc = this.document();
    if (!doc) return false;
    return doc.mimeType === 'application/pdf';
  }

  getFileIcon(): string {
    const doc = this.document();
    if (!doc) return '📄';
    const ext = doc.extension?.toLowerCase() || '';
    if (ext === '.pdf') return '📕';
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) return '🖼️';
    if (ext.includes('doc')) return '📘';
    if (ext.includes('xls')) return '📗';
    if (ext.includes('ppt')) return '📙';
    if (ext === '.txt') return '📝';
    if (['.zip', '.rar'].includes(ext)) return '📦';
    return '📄';
  }

  canApprove(): boolean {
    return this.document()?.status === 'pending';
  }

  toggleEditMode(): void {
    this.editMode.update(v => !v);
    if (!this.editMode() && this.document()) {
      this.editTitle = this.document()!.title;
      this.editCategoryId = this.document()!.categoryId || null;
    }
  }

  saveChanges(): void {
    const doc = this.document();
    if (!doc) return;
    
    this.documentService.updateDocument(doc.id, {
      title: this.editTitle,
      categoryId: this.editCategoryId
    } as any);
    
    setTimeout(() => this.loadDocument(doc.id), 500);
    this.editMode.set(false);
  }

  downloadDocument(): void {
    const doc = this.document();
    if (doc) {
      this.documentService.downloadDocument(doc.id, doc.originalName);
    }
  }

  approveDocument(): void {
    const doc = this.document();
    if (doc) {
      this.documentService.approveDocument(doc.id);
      setTimeout(() => this.loadDocument(doc.id), 500);
    }
  }

  confirmReject(): void {
    const doc = this.document();
    if (doc && this.rejectReason) {
      this.documentService.rejectDocument(doc.id, this.rejectReason);
      setTimeout(() => {
        this.loadDocument(doc.id);
        this.showRejectModal = false;
        this.rejectReason = '';
      }, 500);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedVersionFile = input.files[0];
    }
  }

  uploadNewVersion(): void {
    // Implementation would call API to upload new version
    console.log('Upload new version');
    this.showVersionModal = false;
  }

  downloadVersion(version: DocumentVersion): void {
    console.log('Download version:', version.id);
  }

  restoreVersion(version: DocumentVersion): void {
    console.log('Restore version:', version.id);
  }

  goBack(): void {
    this.router.navigate(['/documents']);
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      draft: 'Brouillon', pending: 'En attente', approved: 'Approuvé',
      rejected: 'Rejeté', archived: 'Archivé'
    };
    return labels[status] || status;
  }
}
