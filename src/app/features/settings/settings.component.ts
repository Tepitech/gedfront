import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="settings-page">
      <div class="page-header">
        <h1>⚙️ Paramètres</h1>
      </div>

      <div class="settings-content">
        <div class="settings-sidebar">
          <button 
            class="sidebar-item" 
            [class.active]="activeSection() === 'general'"
            (click)="activeSection.set('general')"
          >
            🏠 Général
          </button>
          <button 
            class="sidebar-item" 
            [class.active]="activeSection() === 'security'"
            (click)="activeSection.set('security')"
          >
            🔐 Sécurité
          </button>
          <button 
            class="sidebar-item" 
            [class.active]="activeSection() === 'notifications'"
            (click)="activeSection.set('notifications')"
          >
            🔔 Notifications
          </button>
          <button 
            class="sidebar-item" 
            [class.active]="activeSection() === 'appearance'"
            (click)="activeSection.set('appearance')"
          >
            🎨 Apparence
          </button>
        </div>

        <!-- General Section -->
        @if (activeSection() === 'general') {
          <div class="settings-section">
            <div class="section-card">
              <h2>Paramètres généraux</h2>
              
              <div class="form-group">
                <label>Nom de l'application</label>
                <input type="text" [(ngModel)]="settings.appName" class="form-input">
              </div>
              
              <div class="form-group">
                <label>Langue</label>
                <select [(ngModel)]="settings.language" class="form-select">
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                  <option value="es">Español</option>
                </select>
              </div>
              
              <div class="form-group">
                <label>Fuseau horaire</label>
                <select [(ngModel)]="settings.timezone" class="form-select">
                  <option value="Europe/Paris">Paris (GMT+1)</option>
                  <option value="Europe/London">London (GMT+0)</option>
                  <option value="America/New_York">New York (GMT-5)</option>
                </select>
              </div>
              
              <button class="btn-primary" (click)="saveGeneralSettings()">
                Enregistrer
              </button>
            </div>
          </div>
        }

        <!-- Security Section -->
        @if (activeSection() === 'security') {
          <div class="settings-section">
            <div class="section-card">
              <h2>Paramètres de sécurité</h2>
              
              <div class="form-group">
                <label class="toggle-label">
                  <input type="checkbox" [(ngModel)]="settings.twoFactorEnabled">
                  <span>Activer l'authentification à deux facteurs (2FA)</span>
                </label>
              </div>
              
              <div class="form-group">
                <label class="toggle-label">
                  <input type="checkbox" [(ngModel)]="settings.sessionTimeout">
                  <span>Déconnexion automatique après 30 minutes d'inactivité</span>
                </label>
              </div>
              
              <div class="form-group">
                <label class="toggle-label">
                  <input type="checkbox" [(ngModel)]="settings.ipRestriction">
                  <span>Restriction d'accès par adresse IP</span>
                </label>
              </div>
              
              <button class="btn-primary" (click)="saveSecuritySettings()">
                Enregistrer
              </button>
            </div>
          </div>
        }

        <!-- Notifications Section -->
        @if (activeSection() === 'notifications') {
          <div class="settings-section">
            <div class="section-card">
              <h2>Préférences de notifications</h2>
              
              <div class="form-group">
                <label class="toggle-label">
                  <input type="checkbox" [(ngModel)]="settings.emailNotifications">
                  <span>Recevoir les notifications par email</span>
                </label>
              </div>
              
              <div class="form-group">
                <label class="toggle-label">
                  <input type="checkbox" [(ngModel)]="settings.documentAlerts">
                  <span>Alertes pour les nouveaux documents</span>
                </label>
              </div>
              
              <div class="form-group">
                <label class="toggle-label">
                  <input type="checkbox" [(ngModel)]="settings.approvalAlerts">
                  <span>Alertes pour les demandes d'approbation</span>
                </label>
              </div>
              
              <button class="btn-primary" (click)="saveNotificationSettings()">
                Enregistrer
              </button>
            </div>
          </div>
        }

        <!-- Appearance Section -->
        @if (activeSection() === 'appearance') {
          <div class="settings-section">
            <div class="section-card">
              <h2>Paramètres d'apparence</h2>
              
              <div class="form-group">
                <label>Thème</label>
                <div class="theme-options">
                  <button 
                    class="theme-option" 
                    [class.active]="settings.theme === 'light'"
                    (click)="settings.theme = 'light'"
                  >
                    ☀️ Clair
                  </button>
                  <button 
                    class="theme-option" 
                    [class.active]="settings.theme === 'dark'"
                    (click)="settings.theme = 'dark'"
                  >
                    🌙 Sombre
                  </button>
                  <button 
                    class="theme-option" 
                    [class.active]="settings.theme === 'auto'"
                    (click)="settings.theme = 'auto'"
                  >
                    ⚡ Automatique
                  </button>
                </div>
              </div>
              
              <div class="form-group">
                <label>Couleur principale</label>
                <div class="color-options">
                  @for (color of themeColors; track color) {
                    <button 
                      class="color-option" 
                      [style.backgroundColor]="color"
                      [class.selected]="settings.primaryColor === color"
                      (click)="settings.primaryColor = color"
                    ></button>
                  }
                </div>
              </div>
              
              <button class="btn-primary" (click)="saveAppearanceSettings()">
                Enregistrer
              </button>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .settings-page { padding: 32px; animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    
    .page-header h1 { margin: 0 0 24px; color: #0C4A6E; font-size: 32px; font-weight: 700; }
    
    .settings-content { display: flex; gap: 24px; }
    .settings-sidebar { width: 250px; flex-shrink: 0; }
    .sidebar-item { width: 100%; padding: 16px 20px; background: white; border: none; border-radius: 12px; text-align: left; cursor: pointer; font-size: 15px; font-weight: 500; color: #64748B; margin-bottom: 8px; transition: all 0.2s; }
    .sidebar-item:hover { background: #F1F5F9; color: #0EA5E9; }
    .sidebar-item.active { background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; }
    
    .settings-section { flex: 1; }
    .section-card { background: white; border-radius: 20px; padding: 32px; box-shadow: 0 4px 20px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; }
    .section-card h2 { margin: 0 0 24px; color: #0C4A6E; font-size: 22px; }
    
    .form-group { margin-bottom: 20px; }
    .form-group label { display: block; margin-bottom: 8px; color: #374151; font-weight: 500; }
    .form-input, .form-select { width: 100%; padding: 14px 16px; border: 2px solid #E0F2FE; border-radius: 10px; font-size: 15px; box-sizing: border-box; }
    .form-input:focus, .form-select:focus { outline: none; border-color: #0EA5E9; }
    
    .toggle-label { display: flex; align-items: center; gap: 12px; cursor: pointer; }
    .toggle-label input { width: 20px; height: 20px; cursor: pointer; }
    
    .theme-options { display: flex; gap: 12px; }
    .theme-option { flex: 1; padding: 16px; background: #F1F5F9; border: 2px solid #E0F2FE; border-radius: 12px; cursor: pointer; font-weight: 500; color: #64748B; transition: all 0.2s; }
    .theme-option:hover { border-color: #0EA5E9; }
    .theme-option.active { background: #0EA5E9; color: white; border-color: #0EA5E9; }
    
    .color-options { display: flex; gap: 12px; flex-wrap: wrap; }
    .color-option { width: 40px; height: 40px; border-radius: 10px; border: 3px solid transparent; cursor: pointer; transition: all 0.2s; }
    .color-option:hover { transform: scale(1.1); }
    .color-option.selected { border-color: #0C4A6E; }
    
    .btn-primary { padding: 14px 28px; background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.3s; }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(14,165,233,0.4); }
  `]
})
export class SettingsComponent implements OnInit {
  activeSection = signal<'general' | 'security' | 'notifications' | 'appearance'>('general');
  
  settings = {
    appName: 'GED - Gestion Electronique de Documents',
    language: 'fr',
    timezone: 'Europe/Paris',
    twoFactorEnabled: false,
    sessionTimeout: true,
    ipRestriction: false,
    emailNotifications: true,
    documentAlerts: true,
    approvalAlerts: true,
    theme: 'light',
    primaryColor: '#0EA5E9'
  };

  themeColors = [
    '#0EA5E9', '#3B82F6', '#8B5CF6', '#EC4899', 
    '#EF4444', '#F97316', '#EAB308', '#10B981'
  ];

  constructor(
    private authService: AuthService,
    private api: ApiService
  ) {}

  ngOnInit(): void {
    // Check if user is admin
    const user = this.authService.user();
    if (!user || user.role?.name !== 'admin') {
      // Redirect or show error - for now just show limited options
    }
  }

  saveGeneralSettings(): void {
    console.log('Saving general settings:', this.settings);
  }

  saveSecuritySettings(): void {
    console.log('Saving security settings:', this.settings);
  }

  saveNotificationSettings(): void {
    console.log('Saving notification settings:', this.settings);
  }

  saveAppearanceSettings(): void {
    console.log('Saving appearance settings:', this.settings);
  }
}
