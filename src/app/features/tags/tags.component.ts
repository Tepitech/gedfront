import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TagService } from '../../core/services/tag.service';
import { Tag } from '../../core/models/document.model';

@Component({
  selector: 'app-tags',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tags-page">
      <div class="page-header">
        <h1>🏷️ Gestion des Tags</h1>
        <button class="btn-primary" (click)="openCreateModal()">
          ➕ Nouveau tag
        </button>
      </div>

      <div class="tags-grid">
        @for (tag of tags(); track tag.id) {
          <div class="tag-card" [style.borderLeftColor]="tag.color">
            <div class="tag-color" [style.backgroundColor]="tag.color"></div>
            <div class="tag-info">
              <h3>{{ tag.name }}</h3>
              <p>Créé le {{ formatDate(tag.createdAt) }}</p>
            </div>
            <div class="tag-actions">
              <button class="btn-icon" (click)="editTag(tag)" title="Modifier">✏️</button>
              <button class="btn-icon btn-danger" (click)="deleteTag(tag)" title="Supprimer">🗑️</button>
            </div>
          </div>
        } @empty {
          <div class="empty-state">
            <span class="empty-icon">🏷️</span>
            <p>Aucun tag trouvé</p>
            <button class="btn-primary" (click)="openCreateModal()">
              Créer votre premier tag
            </button>
          </div>
        }
      </div>

      <!-- Create/Edit Modal -->
      @if (showModal()) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h2>{{ editingTag() ? 'Modifier le tag' : 'Nouveau tag' }}</h2>
            
            @if (error()) {
              <div class="alert-error">{{ error() }}</div>
            }

            <div class="form-group">
              <label>Nom du tag</label>
              <input type="text" [(ngModel)]="tagName" class="form-input" placeholder="Nom du tag">
            </div>
            
            <div class="form-group">
              <label>Couleur</label>
              <div class="color-picker">
                @for (color of predefinedColors; track color) {
                  <button 
                    class="color-option" 
                    [style.backgroundColor]="color"
                    [class.selected]="tagColor === color"
                    (click)="tagColor = color"
                  ></button>
                }
              </div>
              <input type="color" [(ngModel)]="tagColor" class="color-input">
            </div>
            
            <div class="modal-actions">
              <button class="btn-primary" (click)="saveTag()">
                {{ editingTag() ? 'Enregistrer' : 'Créer' }}
              </button>
              <button class="btn-secondary" (click)="closeModal()">Annuler</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .tags-page { padding: 32px; animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
    .page-header h1 { margin: 0; color: #0C4A6E; font-size: 32px; font-weight: 700; }
    
    .btn-primary { padding: 12px 24px; background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.3s; }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(14,165,233,0.4); }
    
    .tags-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
    .tag-card { background: white; border-radius: 16px; padding: 20px; display: flex; align-items: center; gap: 16px; box-shadow: 0 4px 15px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; border-left: 4px solid; transition: all 0.3s; animation: slideIn 0.3s ease-out; }
    .tag-card:hover { transform: translateY(-4px); box-shadow: 0 8px 30px rgba(14,165,233,0.15); }
    @keyframes slideIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
    
    .tag-color { width: 40px; height: 40px; border-radius: 10px; }
    .tag-info { flex: 1; }
    .tag-info h3 { margin: 0 0 4px; color: #0C4A6E; font-size: 18px; }
    .tag-info p { margin: 0; color: #64748B; font-size: 13px; }
    .tag-actions { display: flex; gap: 8px; }
    .btn-icon { padding: 10px; background: #F1F5F9; border: none; border-radius: 8px; cursor: pointer; transition: all 0.2s; }
    .btn-icon:hover { background: #0EA5E9; }
    .btn-danger:hover { background: #EF4444; }
    
    .empty-state { text-align: center; padding: 80px 40px; background: white; border-radius: 20px; grid-column: 1 / -1; }
    .empty-icon { font-size: 60px; display: block; margin-bottom: 20px; }
    .empty-state p { color: #64748B; margin-bottom: 20px; }
    
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: white; border-radius: 20px; padding: 32px; max-width: 450px; width: 90%; animation: slideUp 0.3s ease-out; }
    @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    .modal h2 { margin: 0 0 24px; color: #0C4A6E; }
    
    .form-group { margin-bottom: 20px; }
    .form-group label { display: block; margin-bottom: 8px; color: #374151; font-weight: 500; }
    .form-input { width: 100%; padding: 14px 16px; border: 2px solid #E0F2FE; border-radius: 10px; font-size: 15px; box-sizing: border-box; }
    .form-input:focus { outline: none; border-color: #0EA5E9; }
    
    .color-picker { display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }
    .color-option { width: 32px; height: 32px; border-radius: 8px; border: 2px solid transparent; cursor: pointer; transition: all 0.2s; }
    .color-option:hover { transform: scale(1.1); }
    .color-option.selected { border-color: #0C4A6E; }
    .color-input { width: 60px; height: 40px; border: none; cursor: pointer; }
    
    .modal-actions { display: flex; gap: 12px; margin-top: 24px; }
    .btn-secondary { padding: 14px 28px; background: #F1F5F9; color: #475569; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; }
    
    .alert-error { padding: 12px 16px; background: #FEE2E2; color: #DC2626; border-radius: 8px; margin-bottom: 16px; }
  `]
})
export class TagsComponent implements OnInit {
  tags = () => this.tagService.tags();
  showModal = signal(false);
  editingTag = signal<Tag | null>(null);
  error = signal('');
  
  tagName = '';
  tagColor = '#0EA5E9';
  
  predefinedColors = [
    '#EF4444', '#F97316', '#F59E0B', '#EAB308', '#84CC16', 
    '#22C55E', '#10B981', '#14B8A6', '#06B6D4', '#0EA5E9',
    '#3B82F6', '#6366F1', '#8B5CF6', '#A855F7', '#D946EF',
    '#EC4899', '#F43F5E', '#6B7280', '#374151'
  ];

  constructor(private tagService: TagService) {}

  ngOnInit(): void {
    this.tagService.getTags();
  }

  openCreateModal(): void {
    this.editingTag.set(null);
    this.tagName = '';
    this.tagColor = '#0EA5E9';
    this.error.set('');
    this.showModal.set(true);
  }

  editTag(tag: Tag): void {
    this.editingTag.set(tag);
    this.tagName = tag.name;
    this.tagColor = tag.color;
    this.error.set('');
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingTag.set(null);
  }

  saveTag(): void {
    if (!this.tagName.trim()) {
      this.error.set('Le nom du tag est requis');
      return;
    }

    const editing = this.editingTag();
    if (editing) {
      this.tagService.updateTag(editing.id, { name: this.tagName, color: this.tagColor });
    } else {
      this.tagService.createTag({ name: this.tagName, color: this.tagColor });
    }
    
    setTimeout(() => this.closeModal(), 500);
  }

  deleteTag(tag: Tag): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le tag "${tag.name}" ?`)) {
      this.tagService.deleteTag(tag.id);
    }
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
