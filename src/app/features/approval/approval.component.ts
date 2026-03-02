import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DocumentService } from '../../core/services/document.service';
import { Document } from '../../core/models/document.model';

@Component({
  selector: 'app-approval',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="approval-page">
      <div class="page-header">
        <h1>✅ Workflow d'Approbation</h1>
        <span class="badge">{{ pendingDocuments().length }} en attente</span>
      </div>

      @if (loading()) {
        <div class="loading">Chargement...</div>
      } @else if (pendingDocuments().length > 0) {
        <div class="documents-list">
          @for (doc of pendingDocuments(); track doc.id) {
            <div class="document-card">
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
                  <span class="doc-category">{{ doc.category?.name || 'Non classé' }}</span>
                  <span class="doc-date">Uploadé le {{ formatDate(doc.createdAt) }}</span>
                </p>
                @if (doc.uploadedBy) {
                  <p class="doc-uploader">Par: {{ doc.uploader?.firstName }} {{ doc.uploader?.lastName }}</p>
                }
              </div>
              <div class="doc-actions">
                <button class="btn-approve" (click)="approveDocument(doc)">
                  ✅ Approuver
                </button>
                <button class="btn-reject" (click)="openRejectModal(doc)">
                  ❌ Rejeter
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
          <span class="empty-icon">✅</span>
          <h3>Aucun document en attente</h3>
          <p>Tous les documents ont été traités</p>
        </div>
      }

      <!-- Reject Modal -->
      @if (showRejectModal()) {
        <div class="modal-overlay" (click)="closeRejectModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h2>Rejeter le document</h2>
            <p class="modal-subtitle">{{ selectedDocument()?.title }}</p>
            
            <div class="form-group">
              <label>Raison du rejet</label>
              <textarea 
                [(ngModel)]="rejectReason" 
                class="form-textarea" 
                rows="4"
                placeholder="Veuillez indiquer la raison du rejet..."
              ></textarea>
            </div>
            
            <div class="modal-actions">
              <button class="btn-reject" (click)="confirmReject()">
                Confirmer le rejet
              </button>
              <button class="btn-secondary" (click)="closeRejectModal()">
                Annuler
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .approval-page { padding: 32px; animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
    .page-header h1 { margin: 0; color: #0C4A6E; font-size: 32px; font-weight: 700; }
    .badge { padding: 8px 20px; background: linear-gradient(135deg, #FEF3C7, #FDE68A); color: #D97706; border-radius: 20px; font-weight: 600; font-size: 14px; }
    
    .documents-list { display: flex; flex-direction: column; gap: 16px; }
    .document-card { background: white; border-radius: 16px; padding: 24px; display: flex; gap: 20px; align-items: center; box-shadow: 0 4px 20px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; transition: all 0.3s; animation: slideIn 0.3s ease-out; }
    .document-card:hover { border-color: #0EA5E9; transform: translateY(-2px); }
    @keyframes slideIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
    
    .doc-icon { font-size: 48px; width: 70px; height: 70px; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #FEF3C7, #FDE68A); border-radius: 16px; }
    .doc-info { flex: 1; }
    .doc-info h3 { margin: 0 0 8px; }
    .doc-info h3 a { color: #0C4A6E; text-decoration: none; font-size: 18px; }
    .doc-info h3 a:hover { color: #0EA5E9; text-decoration: underline; }
    .doc-meta { margin: 0 0 6px; color: #64748B; font-size: 14px; display: flex; gap: 12px; align-items: center; }
    .doc-category { background: #E0F2FE; color: #0284C7; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; }
    .doc-uploader { margin: 8px 0 0; color: #64748B; font-size: 13px; }
    
    .doc-actions { display: flex; gap: 12px; align-items: center; }
    .btn-approve, .btn-reject, .btn-view { padding: 12px 20px; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.3s; }
    .btn-approve { background: linear-gradient(135deg, #10B981, #059669); color: white; }
    .btn-reject { background: linear-gradient(135deg, #EF4444, #DC2626); color: white; }
    .btn-view { background: #F1F5F9; font-size: 18px; padding: 12px; }
    .btn-approve:hover, .btn-reject:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(0,0,0,0.2); }
    .btn-view:hover { background: #0EA5E9; }
    
    .empty-state { text-align: center; padding: 80px 40px; background: white; border-radius: 20px; }
    .empty-icon { font-size: 80px; display: block; margin-bottom: 20px; }
    .empty-state h3 { color: #0C4A6E; margin: 0 0 8px; }
    .empty-state p { color: #64748B; }
    .loading { text-align: center; padding: 60px; color: #64748B; }
    
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: white; border-radius: 20px; padding: 32px; max-width: 500px; width: 90%; animation: slideUp 0.3s ease-out; }
    @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    .modal h2 { margin: 0 0 8px; color: #0C4A6E; }
    .modal-subtitle { color: #64748B; margin: 0 0 24px; }
    
    .form-group { margin-bottom: 20px; }
    .form-group label { display: block; margin-bottom: 8px; color: #374151; font-weight: 500; }
    .form-textarea { width: 100%; padding: 14px 16px; border: 2px solid #E0F2FE; border-radius: 10px; font-size: 15px; resize: vertical; box-sizing: border-box; }
    .form-textarea:focus { outline: none; border-color: #0EA5E9; }
    
    .modal-actions { display: flex; gap: 12px; margin-top: 24px; }
    .btn-secondary { padding: 14px 28px; background: #F1F5F9; color: #475569; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; }
  `]
})
export class ApprovalComponent implements OnInit {
  loading = signal(false);
  showRejectModal = signal(false);
  selectedDocument = signal<Document | null>(null);
  rejectReason = '';
  private allDocuments = signal<Document[]>([]);

  pendingDocuments = signal<Document[]>([]);

  constructor(private documentService: DocumentService) {}

  ngOnInit(): void {
    this.loadPendingDocuments();
  }

  loadPendingDocuments(): void {
    this.loading.set(true);
    this.documentService.getDocuments({ status: 'pending', limit: 50 });
    
    setTimeout(() => {
      const docs = this.documentService.documents();
      this.allDocuments.set(docs);
      this.pendingDocuments.set(docs.filter(d => d.status === 'pending'));
      this.loading.set(false);
    }, 500);
  }

  approveDocument(doc: Document): void {
    this.documentService.approveDocument(doc.id);
    setTimeout(() => this.loadPendingDocuments(), 500);
  }

  openRejectModal(doc: Document): void {
    this.selectedDocument.set(doc);
    this.rejectReason = '';
    this.showRejectModal.set(true);
  }

  closeRejectModal(): void {
    this.showRejectModal.set(false);
    this.selectedDocument.set(null);
  }

  confirmReject(): void {
    const doc = this.selectedDocument();
    if (doc && this.rejectReason) {
      this.documentService.rejectDocument(doc.id, this.rejectReason);
      setTimeout(() => {
        this.closeRejectModal();
        this.loadPendingDocuments();
      }, 500);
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

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
