import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DocumentService } from '../../core/services/document.service';
import { Document } from '../../core/models/document.model';

@Component({
  selector: 'app-trash',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="trash-page">
      <div class="page-header">
        <h1>🗑️ Corbeille</h1>
        <div class="header-actions">
          <button class="btn-secondary" (click)="loadTrash()" title="Rafraîchir">
            🔄
          </button>
          @if (deletedDocuments().length > 0) {
            <button class="btn-danger" (click)="emptyTrash()">
              🗑️ Vider la corbeille
            </button>
          }
        </div>
      </div>

      <div class="tabs">
        <button 
          class="tab" 
          [class.active]="activeTab() === 'deleted'"
          (click)="activeTab.set('deleted')"
        >
          🗑️ Supprimés ({{ deletedDocuments().length }})
        </button>
        <button 
          class="tab" 
          [class.active]="activeTab() === 'archived'"
          (click)="activeTab.set('archived')"
        >
          🗄️ Archivés ({{ archivedDocuments().length }})
        </button>
      </div>

      @if (loading()) {
        <div class="loading">Chargement...</div>
      } @else {
        @if (activeTab() === 'deleted') {
          @if (deletedDocuments().length > 0) {
            <div class="documents-list">
              @for (doc of deletedDocuments(); track doc.id) {
                <div class="document-card deleted">
                  <div class="doc-icon">
                    {{ getDocIcon(doc.extension) }}
                  </div>
                  <div class="doc-info">
                    <h3>{{ doc.title }}</h3>
                    <p class="doc-meta">
                      {{ doc.originalName }} • {{ formatSize(doc.size) }}
                    </p>
                    <p class="doc-meta">
                      <span>Supprimé le {{ formatDate(doc.deletedAt) }}</span>
                    </p>
                  </div>
                  <div class="doc-actions">
                    <button class="btn-restore" (click)="restoreDocument(doc)" title="Restaurer">
                      ↩️ Restaurer
                    </button>
                    <button class="btn-delete-permanent" (click)="deletePermanently(doc)" title="Supprimer définitivement">
                      🗑️ Supprimer
                    </button>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="empty-state">
              <span class="empty-icon">🗑️</span>
              <h3>La corbeille est vide</h3>
              <p>Les documents supprimés apparaîtront ici</p>
            </div>
          }
        }

        @if (activeTab() === 'archived') {
          @if (archivedDocuments().length > 0) {
            <div class="documents-list">
              @for (doc of archivedDocuments(); track doc.id) {
                <div class="document-card archived">
                  <div class="doc-icon">
                    {{ getDocIcon(doc.extension) }}
                  </div>
                  <div class="doc-info">
                    <h3>
                      <a [routerLink]="['/documents', doc.id]">{{ doc.title }}</a>
                    </h3>
                    <p class="doc-meta">
                      {{ doc.originalName }} • {{ formatSize(doc.size) }}
                    </p>
                    <p class="doc-meta">
                      <span>Archivé le {{ formatDate(doc.archivedAt) }}</span>
                    </p>
                  </div>
                  <div class="doc-actions">
                    <button class="btn-restore" (click)="unarchiveDocument(doc)" title="Désarchiver">
                      📂 Désarchiver
                    </button>
                    <a [routerLink]="['/documents', doc.id]" class="btn-view" title="Voir">
                      👁️
                    </a>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="empty-state">
              <span class="empty-icon">🗄️</span>
              <h3>Aucun document archivé</h3>
              <p>Les documents archivés apparaîtront ici</p>
            </div>
          }
        }
      }
    </div>
  `,
  styles: [`
    .trash-page { padding: 32px; animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
    .page-header h1 { margin: 0; color: #0C4A6E; font-size: 32px; font-weight: 700; }
    .header-actions { display: flex; gap: 12px; }
    
    .btn-secondary, .btn-danger, .btn-restore, .btn-delete-permanent, .btn-view { padding: 12px 20px; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.3s; }
    .btn-secondary { background: #F1F5F9; font-size: 18px; padding: 12px; }
    .btn-danger { background: linear-gradient(135deg, #EF4444, #DC2626); color: white; }
    .btn-restore { background: linear-gradient(135deg, #10B981, #059669); color: white; }
    .btn-delete-permanent { background: linear-gradient(135deg, #7C3AED, #6D28D9); color: white; }
    .btn-view { background: #F1F5F9; font-size: 18px; padding: 12px; }
    .btn-danger:hover, .btn-restore:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(0,0,0,0.2); }
    .btn-secondary:hover { background: #E0F2FE; }
    .btn-view:hover { background: #0EA5E9; }
    
    .tabs { display: flex; gap: 8px; margin-bottom: 24px; }
    .tab { padding: 14px 28px; background: white; border: 2px solid #E0F2FE; border-radius: 10px; cursor: pointer; font-weight: 600; color: #64748B; transition: all 0.2s; }
    .tab:hover { border-color: #0EA5E9; color: #0EA5E9; }
    .tab.active { background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; border-color: #0EA5E9; }
    
    .documents-list { display: flex; flex-direction: column; gap: 16px; }
    .document-card { background: white; border-radius: 16px; padding: 24px; display: flex; gap: 20px; align-items: center; box-shadow: 0 4px 20px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; transition: all 0.3s; animation: slideIn 0.3s ease-out; }
    .document-card.deleted { border-left: 4px solid #EF4444; }
    .document-card.archived { border-left: 4px solid #F59E0B; }
    .document-card:hover { transform: translateY(-2px); }
    @keyframes slideIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
    
    .doc-icon { font-size: 48px; width: 70px; height: 70px; display: flex; align-items: center; justify-content: center; background: #F8FAFC; border-radius: 16px; }
    .doc-info { flex: 1; }
    .doc-info h3 { margin: 0 0 8px; color: #0C4A6E; font-size: 18px; }
    .doc-info h3 a { color: #0C4A6E; text-decoration: none; }
    .doc-info h3 a:hover { color: #0EA5E9; }
    .doc-meta { margin: 0 0 6px; color: #64748B; font-size: 14px; }
    
    .doc-actions { display: flex; gap: 12px; }
    
    .empty-state { text-align: center; padding: 80px 40px; background: white; border-radius: 20px; }
    .empty-icon { font-size: 80px; display: block; margin-bottom: 20px; }
    .empty-state h3 { color: #0C4A6E; margin: 0 0 8px; }
    .empty-state p { color: #64748B; }
    .loading { text-align: center; padding: 60px; color: #64748B; }
  `]
})
export class TrashComponent implements OnInit {
  loading = signal(false);
  activeTab = signal<'deleted' | 'archived'>('deleted');
  deletedDocuments = signal<Document[]>([]);
  archivedDocuments = signal<Document[]>([]);

  constructor(private documentService: DocumentService) {}

  ngOnInit(): void {
    this.loadTrash();
  }

  loadTrash(): void {
    this.loading.set(true);
    
    // Load deleted documents
    this.documentService.getDocuments({ status: 'deleted', limit: 50 });
    setTimeout(() => {
      this.deletedDocuments.set(this.documentService.documents().filter(d => d.isDeleted));
    }, 500);

    // Load archived documents
    this.documentService.getDocuments({ status: 'archived', limit: 50 });
    setTimeout(() => {
      this.archivedDocuments.set(this.documentService.documents().filter(d => d.isArchived));
      this.loading.set(false);
    }, 1000);
  }

  restoreDocument(doc: Document): void {
    this.documentService.restoreDocument(doc.id);
    setTimeout(() => this.loadTrash(), 500);
  }

  deletePermanently(doc: Document): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer définitivement "${doc.title}" ? Cette action est irréversible.`)) {
      this.documentService.deleteDocument(doc.id, true);
      setTimeout(() => this.loadTrash(), 500);
    }
  }

  unarchiveDocument(doc: Document): void {
    // Unarchive - set status to approved
    this.documentService.updateDocument(doc.id, { status: 'approved' } as any);
    setTimeout(() => this.loadTrash(), 500);
  }

  emptyTrash(): void {
    if (confirm('Êtes-vous sûr de vouloir vider la corbeille ? Cette action est irréversible.')) {
      const docs = this.deletedDocuments();
      docs.forEach(doc => {
        this.documentService.deleteDocument(doc.id, true);
      });
      setTimeout(() => this.loadTrash(), 500);
    }
  }

  getDocIcon(extension: string | undefined): string {
    if (!extension) return '📄';
    const ext = extension.toLowerCase();
    if (ext === '.pdf') return '📕';
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) return '🖼️';
    if (ext.includes('doc')) return '📘';
    if (ext.includes('xls')) return '📗';
    return '📄';
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
