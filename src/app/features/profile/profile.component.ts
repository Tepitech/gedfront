import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="profile-page">
      <div class="page-header">
        <h1>👤 Mon Profil</h1>
      </div>

      <div class="profile-content">
        <!-- Profile Card -->
        <div class="profile-card">
          <div class="avatar-section">
            <div class="avatar">
              @if (user()?.avatar) {
                <img [src]="user()!.avatar" alt="Avatar">
              } @else {
                <span class="avatar-initials">{{ getInitials() }}</span>
              }
            </div>
            <button class="btn-change-avatar" (click)="showAvatarModal = true">
              📷 Changer
            </button>
          </div>
          
          <div class="user-info">
            <h2>{{ user()?.firstName }} {{ user()?.lastName }}</h2>
            <p class="user-email">{{ user()?.email }}</p>
            <span class="user-role" [class]="'role-' + user()?.role?.name">
              {{ getRoleLabel() }}
            </span>
          </div>
        </div>

        <!-- Tabs -->
        <div class="tabs">
          <button 
            class="tab" 
            [class.active]="activeTab() === 'info'"
            (click)="activeTab.set('info')"
          >
            Informations
          </button>
          <button 
            class="tab" 
            [class.active]="activeTab() === 'password'"
            (click)="activeTab.set('password')"
          >
            Mot de passe
          </button>
        </div>

        <!-- Info Tab -->
        @if (activeTab() === 'info') {
          <div class="tab-content">
            <div class="form-card">
              <h3>Informations personnelles</h3>
              
              @if (successMessage()) {
                <div class="alert-success">{{ successMessage() }}</div>
              }

              <div class="form-group">
                <label>Prénom</label>
                <input type="text" [(ngModel)]="firstName" class="form-input">
              </div>
              
              <div class="form-group">
                <label>Nom</label>
                <input type="text" [(ngModel)]="lastName" class="form-input">
              </div>
              
              <div class="form-group">
                <label>Email</label>
                <input type="email" [(ngModel)]="email" class="form-input" disabled>
                <small>L'email ne peut pas être modifié</small>
              </div>
              
              <button class="btn-primary" (click)="updateProfile()">
                Enregistrer les modifications
              </button>
            </div>
          </div>
        }

        <!-- Password Tab -->
        @if (activeTab() === 'password') {
          <div class="tab-content">
            <div class="form-card">
              <h3>Changer le mot de passe</h3>
              
              @if (passwordError()) {
                <div class="alert-error">{{ passwordError() }}</div>
              }
              @if (passwordSuccess()) {
                <div class="alert-success">{{ passwordSuccess() }}</div>
              }

              <div class="form-group">
                <label>Mot de passe actuel</label>
                <input type="password" [(ngModel)]="currentPassword" class="form-input">
              </div>
              
              <div class="form-group">
                <label>Nouveau mot de passe</label>
                <input type="password" [(ngModel)]="newPassword" class="form-input">
                <small>Minimum 8 caractères, au moins 1 majuscule et 1 chiffre</small>
              </div>
              
              <div class="form-group">
                <label>Confirmer le mot de passe</label>
                <input type="password" [(ngModel)]="confirmPassword" class="form-input">
              </div>
              
              <button class="btn-primary" (click)="changePassword()">
                Changer le mot de passe
              </button>
            </div>
          </div>
        }
      </div>

      <!-- Avatar Modal -->
      @if (showAvatarModal) {
        <div class="modal-overlay" (click)="showAvatarModal = false">
          <div class="modal" (click)="$event.stopPropagation()">
            <h2>Changer l'avatar</h2>
            <div class="form-group">
              <label>URL de l'image</label>
              <input type="text" [(ngModel)]="newAvatarUrl" class="form-input" placeholder="https://...">
            </div>
            <div class="modal-actions">
              <button class="btn-primary" (click)="updateAvatar()">Enregistrer</button>
              <button class="btn-secondary" (click)="showAvatarModal = false">Annuler</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .profile-page { padding: 32px; animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    
    .page-header h1 { margin: 0 0 24px; color: #0C4A6E; font-size: 32px; font-weight: 700; }
    
    .profile-content { max-width: 800px; }
    
    .profile-card { background: white; border-radius: 20px; padding: 32px; display: flex; gap: 32px; align-items: center; box-shadow: 0 4px 20px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; margin-bottom: 24px; }
    .avatar-section { display: flex; flex-direction: column; align-items: center; gap: 12px; }
    .avatar { width: 120px; height: 120px; border-radius: 50%; background: linear-gradient(135deg, #0EA5E9, #0284C7); display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .avatar img { width: 100%; height: 100%; object-fit: cover; }
    .avatar-initials { font-size: 40px; font-weight: 700; color: white; }
    .btn-change-avatar { background: #F1F5F9; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 13px; color: #64748B; }
    .btn-change-avatar:hover { background: #E0F2FE; color: #0EA5E9; }
    
    .user-info h2 { margin: 0 0 8px; color: #0C4A6E; font-size: 24px; }
    .user-email { margin: 0 0 12px; color: #64748B; }
    .user-role { padding: 6px 16px; border-radius: 20px; font-size: 13px; font-weight: 600; text-transform: uppercase; }
    .role-admin { background: #FEE2E2; color: #DC2626; }
    .role-manager { background: #FEF3C7; color: #D97706; }
    .role-user { background: #D1FAE5; color: #059669; }
    .role-guest { background: #E5E7EB; color: #374151; }
    
    .tabs { display: flex; gap: 8px; margin-bottom: 24px; }
    .tab { padding: 12px 24px; background: white; border: 2px solid #E0F2FE; border-radius: 10px; cursor: pointer; font-weight: 600; color: #64748B; transition: all 0.2s; }
    .tab:hover { border-color: #0EA5E9; color: #0EA5E9; }
    .tab.active { background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; border-color: #0EA5E9; }
    
    .tab-content { animation: slideIn 0.3s ease-out; }
    @keyframes slideIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
    
    .form-card { background: white; border-radius: 16px; padding: 32px; box-shadow: 0 4px 20px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; }
    .form-card h3 { margin: 0 0 24px; color: #0C4A6E; font-size: 20px; }
    
    .form-group { margin-bottom: 20px; }
    .form-group label { display: block; margin-bottom: 8px; color: #374151; font-weight: 500; }
    .form-group small { display: block; margin-top: 6px; color: #64748B; font-size: 13px; }
    .form-input { width: 100%; padding: 14px 16px; border: 2px solid #E0F2FE; border-radius: 10px; font-size: 15px; transition: all 0.3s; box-sizing: border-box; }
    .form-input:focus { outline: none; border-color: #0EA5E9; box-shadow: 0 0 0 4px rgba(14,165,233,0.1); }
    .form-input:disabled { background: #F1F5F9; color: #64748B; }
    
    .btn-primary { padding: 14px 28px; background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.3s; }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(14,165,233,0.4); }
    .btn-secondary { padding: 14px 28px; background: #F1F5F9; color: #475569; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; }
    
    .alert-success { padding: 14px 20px; background: #D1FAE5; color: #059669; border-radius: 10px; margin-bottom: 20px; font-weight: 500; }
    .alert-error { padding: 14px 20px; background: #FEE2E2; color: #DC2626; border-radius: 10px; margin-bottom: 20px; font-weight: 500; }
    
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: white; border-radius: 20px; padding: 32px; max-width: 450px; width: 90%; }
    .modal h2 { margin: 0 0 24px; color: #0C4A6E; }
    .modal-actions { display: flex; gap: 12px; margin-top: 24px; }
  `]
})
export class ProfileComponent implements OnInit {
  user = signal<User | null>(null);
  activeTab = signal<'info' | 'password'>('info');
  showAvatarModal = false;
  newAvatarUrl = '';
  
  // Profile fields
  firstName = '';
  lastName = '';
  email = '';
  
  // Password fields
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  
  successMessage = signal('');
  passwordError = signal('');
  passwordSuccess = signal('');

  constructor(
    private authService: AuthService,
    private api: ApiService
  ) {}

  ngOnInit(): void {
    this.user.set(this.authService.user());
    if (this.user()) {
      this.firstName = this.user()!.firstName;
      this.lastName = this.user()!.lastName;
      this.email = this.user()!.email;
    }
  }

  getInitials(): string {
    const user = this.user();
    if (!user) return '?';
    return (user.firstName?.charAt(0) || '') + (user.lastName?.charAt(0) || '');
  }

  getRoleLabel(): string {
    const role = this.user()?.role?.name;
    const labels: Record<string, string> = {
      admin: 'Administrateur',
      manager: 'Gestionnaire',
      user: 'Utilisateur',
      guest: 'Invité'
    };
    return labels[role || 'user'] || role || 'Utilisateur';
  }

  updateProfile(): void {
    this.api.put<{success: boolean; data: User}>('/users/me', {
      firstName: this.firstName,
      lastName: this.lastName
    }).subscribe({
      next: (response) => {
        if (response.success) {
          const currentUser = this.authService.user();
          if (currentUser) {
            const updatedUser = { ...currentUser, firstName: this.firstName, lastName: this.lastName };
            this.authService['currentUser'].set(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            this.user.set(updatedUser);
          }
          this.successMessage.set('Profil mis à jour avec succès');
          setTimeout(() => this.successMessage.set(''), 3000);
        }
      }
    });
  }

  changePassword(): void {
    this.passwordError.set('');
    this.passwordSuccess.set('');

    if (this.newPassword !== this.confirmPassword) {
      this.passwordError.set('Les mots de passe ne correspondent pas');
      return;
    }

    if (this.newPassword.length < 8) {
      this.passwordError.set('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    this.api.post<{success: boolean}>('/auth/change-password', {
      currentPassword: this.currentPassword,
      newPassword: this.newPassword
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.passwordSuccess.set('Mot de passe changé avec succès');
          this.currentPassword = '';
          this.newPassword = '';
          this.confirmPassword = '';
          setTimeout(() => this.passwordSuccess.set(''), 3000);
        }
      },
      error: () => {
        this.passwordError.set('Mot de passe actuel incorrect');
      }
    });
  }

  updateAvatar(): void {
    if (this.newAvatarUrl) {
      const currentUser = this.user();
      if (currentUser) {
        const updatedUser = { ...currentUser, avatar: this.newAvatarUrl };
        this.authService['currentUser'].set(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        this.user.set(updatedUser);
        this.showAvatarModal = false;
        this.newAvatarUrl = '';
      }
    }
  }
}
