import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter, Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { DocumentService } from '../../core/services/document.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="dashboard">
      <aside class="sidebar">
        <div class="sidebar-header">
          <h2>🗂️ GED</h2>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/dashboard" class="nav-item active">
            <span class="icon">📊</span>
            <span>Dashboard</span>
          </a>
          <a routerLink="/documents" class="nav-item">
            <span class="icon">📄</span>
            <span>Documents</span>
          </a>
          <a routerLink="/categories" class="nav-item">
            <span class="icon">📁</span>
            <span>Catégories</span>
          </a>
          @if (authService.hasPermission('users:read')) {
            <a routerLink="/users" class="nav-item">
              <span class="icon">👥</span>
              <span>Utilisateurs</span>
            </a>
          }
          @if (authService.hasPermission('audit:read')) {
            <a routerLink="/audit" class="nav-item">
              <span class="icon">📝</span>
              <span>Journal d'audit</span>
            </a>
          }
          <a routerLink="/search" class="nav-item">
            <span class="icon">🔍</span>
            <span>Recherche</span>
          </a>
          <a routerLink="/tags" class="nav-item">
            <span class="icon">🏷️</span>
            <span>Tags</span>
          </a>
          <a routerLink="/approval" class="nav-item">
            <span class="icon">✅</span>
            <span>Approbations</span>
          </a>
          <a routerLink="/trash" class="nav-item">
            <span class="icon">🗑️</span>
            <span>Corbeille</span>
          </a>
          <a routerLink="/notifications" class="nav-item">
            <span class="icon">🔔</span>
            <span>Notifications</span>
          </a>
          <a routerLink="/profile" class="nav-item">
            <span class="icon">👤</span>
            <span>Profil</span>
          </a>
        </nav>
      </aside>

      <main class="main-content">
        <header class="topbar">
          <div class="search-box">
            <input 
              type="text" 
              placeholder="Rechercher..." 
              [(ngModel)]="searchQuery"
              (keyup.enter)="onSearch()"
            >
          </div>
          <div class="user-menu">
            <span class="user-name">{{ authService.user()?.firstName }} {{ authService.user()?.lastName }}</span>
            <button (click)="logout()" class="btn-logout">Déconnexion</button>
          </div>
        </header>

        <div class="content">
          <h1>Bienvenue sur votre espace GED</h1>
          
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon">📄</div>
              <div class="stat-info">
                <span class="stat-value">{{ documentService.stats().totalDocuments }}</span>
                <span class="stat-label">Documents</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">📁</div>
              <div class="stat-info">
                <span class="stat-value">{{ documentService.stats().totalCategories }}</span>
                <span class="stat-label">Catégories</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">⏳</div>
              <div class="stat-info">
                <span class="stat-value">{{ documentService.stats().pendingApproval }}</span>
                <span class="stat-label">En attente</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">✅</div>
              <div class="stat-info">
                <span class="stat-value">{{ documentService.stats().approved }}</span>
                <span class="stat-label">Approuvés</span>
              </div>
            </div>
          </div>

          <div class="actions-grid">
            <a routerLink="/documents/upload" class="action-card">
              <span class="action-icon">📤</span>
              <span class="action-title">Uploader un document</span>
              <span class="action-desc">Ajoutez un nouveau document</span>
            </a>
            <a routerLink="/documents" class="action-card">
              <span class="action-icon">🔍</span>
              <span class="action-title">Rechercher</span>
              <span class="action-desc">Trouvez un document</span>
            </a>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .dashboard {
      display: flex;
      min-height: 100vh;
      background: linear-gradient(180deg, #E0F2FE 0%, #F0F9FF 100%);
    }

    .sidebar {
      width: 260px;
      background: linear-gradient(180deg, #0EA5E9 0%, #0284C7 100%);
      display: flex;
      flex-direction: column;
      box-shadow: 4px 0 20px rgba(14, 165, 233, 0.15);
    }

    .sidebar-header {
      padding: 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .sidebar-header h2 {
      margin: 0;
      font-size: 24px;
      color: white;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .sidebar-nav {
      padding: 16px;
      flex: 1;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 8px;
      color: rgba(255, 255, 255, 0.85);
      text-decoration: none;
      transition: all 0.2s;
      margin-bottom: 4px;
    }

    .nav-item:hover, .nav-item.active {
      background: rgba(255, 255, 255, 0.2);
      color: white;
    }

    .nav-item .icon {
      font-size: 20px;
    }

    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 32px;
      background: white;
      border-bottom: 1px solid #E0F2FE;
      box-shadow: 0 2px 10px rgba(14, 165, 233, 0.08);
    }

    .search-box input {
      padding: 10px 16px;
      border: 2px solid #E0F2FE;
      border-radius: 8px;
      width: 300px;
      font-size: 14px;
      transition: border-color 0.2s;
    }

    .search-box input:focus {
      outline: none;
      border-color: #0EA5E9;
    }

    .user-menu {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .user-name {
      font-weight: 500;
      color: #0C4A6E;
    }

    .btn-logout {
      padding: 8px 16px;
      background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%);
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .btn-logout:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(14, 165, 233, 0.3);
    }

    .content {
      padding: 32px;
      flex: 1;
    }

    .content h1 {
      margin: 0 0 32px 0;
      color: #0C4A6E;
      font-weight: 600;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
      margin-bottom: 32px;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 4px 15px rgba(14, 165, 233, 0.1);
      border: 1px solid #E0F2FE;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px 165,  rgba(14,233, 0.15);
    }

    .stat-icon {
      font-size: 40px;
    }

    .stat-info {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 28px;
      font-weight: 700;
      color: #0284C7;
    }

    .stat-label {
      color: #64748B;
      font-size: 14px;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 24px;
    }

    .action-card {
      background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%);
      border-radius: 12px;
      padding: 32px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      text-decoration: none;
      transition: transform 0.2s, box-shadow 0.2s;
      box-shadow: 0 4px 15px rgba(14, 165, 233, 0.25);
      color: white;
    }

    .action-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 30px rgba(14, 165, 233, 0.35);
    }

    .action-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }

    .action-title {
      font-size: 18px;
      font-weight: 600;
      color: white;
      margin-bottom: 8px;
    }

    .action-desc {
      color: rgba(255, 255, 255, 0.85);
      font-size: 14px;
    }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  searchQuery = '';
  private routerSubscription?: Subscription;

  constructor(
    public authService: AuthService,
    public documentService: DocumentService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Load stats on initial load
    this.loadStats();
    
    // Subscribe to router events to refresh stats when navigating to dashboard
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      // Check if we're on the dashboard route
      if (this.router.url === '/dashboard' || this.router.url.startsWith('/dashboard')) {
        this.loadStats();
      }
    });
  }

  ngOnDestroy(): void {
    // Clean up subscription to prevent memory leaks
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  private loadStats(): void {
    this.documentService.getStats();
  }

  onSearch(): void {
    if (this.searchQuery.trim()) {
      // Navigate to documents page with search query
      this.router.navigate(['/documents'], { 
        queryParams: { search: this.searchQuery.trim() } 
      });
    }
  }

  // Getter pour accéder aux stats depuis le service
  get stats() {
    return this.documentService.stats;
  }

  logout(): void {
    this.authService.logout();
  }
}
