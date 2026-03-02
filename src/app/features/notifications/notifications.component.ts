import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationService, Notification } from '../../core/services/notification.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="notifications-page">
      <div class="page-header">
        <h1>🔔 Notifications</h1>
        @if (unreadCount() > 0) {
          <button class="btn-secondary" (click)="markAllAsRead()">
            ✅ Tout marquer comme lu
          </button>
        }
      </div>

      @if (loading()) {
        <div class="loading">Chargement...</div>
      } @else if (notifications().length > 0) {
        <div class="notifications-list">
          @for (notification of notifications(); track notification.id) {
            <div 
              class="notification-card" 
              [class.unread]="!notification.isRead"
              (click)="onNotificationClick(notification)"
            >
              <div class="notification-icon">
                {{ getNotificationIcon(notification.type) }}
              </div>
              <div class="notification-content">
                <h3>{{ notification.title }}</h3>
                <p>{{ notification.message }}</p>
                <span class="notification-date">{{ formatDate(notification.createdAt) }}</span>
              </div>
              <div class="notification-actions">
                @if (!notification.isRead) {
                  <button 
                    class="btn-icon" 
                    (click)="markAsRead(notification.id); $event.stopPropagation()"
                    title="Marquer comme lu"
                  >
                    ✓
                  </button>
                }
                <button 
                  class="btn-icon btn-danger" 
                  (click)="deleteNotification(notification.id); $event.stopPropagation()"
                  title="Supprimer"
                >
                  🗑️
                </button>
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="empty-state">
          <span class="empty-icon">🔔</span>
          <h3>Aucune notification</h3>
          <p>Vous êtes à jour !</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .notifications-page { padding: 32px; animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
    .page-header h1 { margin: 0; color: #0C4A6E; font-size: 32px; font-weight: 700; }
    
    .btn-secondary { padding: 12px 24px; background: #F1F5F9; color: #475569; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.3s; }
    .btn-secondary:hover { background: #E0F2FE; color: #0EA5E9; }
    
    .notifications-list { display: flex; flex-direction: column; gap: 12px; }
    .notification-card { display: flex; gap: 16px; padding: 20px; background: white; border-radius: 16px; box-shadow: 0 4px 15px rgba(14,165,233,0.08); border: 1px solid #E0F2FE; cursor: pointer; transition: all 0.3s; animation: slideIn 0.3s ease-out; }
    .notification-card:hover { border-color: #0EA5E9; transform: translateX(4px); }
    .notification-card.unread { border-left: 4px solid #0EA5E9; background: linear-gradient(90deg, #F0F9FF, white); }
    @keyframes slideIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
    
    .notification-icon { font-size: 32px; width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; background: #F1F5F9; border-radius: 12px; }
    .notification-content { flex: 1; }
    .notification-content h3 { margin: 0 0 6px; color: #0C4A6E; font-size: 16px; }
    .notification-content p { margin: 0 0 8px; color: #64748B; font-size: 14px; }
    .notification-date { font-size: 12px; color: #94A3B8; }
    
    .notification-actions { display: flex; gap: 8px; align-items: flex-start; }
    .btn-icon { padding: 8px 12px; background: #F1F5F9; border: none; border-radius: 8px; cursor: pointer; transition: all 0.2s; }
    .btn-icon:hover { background: #0EA5E9; color: white; }
    .btn-danger:hover { background: #EF4444; }
    
    .empty-state { text-align: center; padding: 80px 40px; background: white; border-radius: 20px; }
    .empty-icon { font-size: 80px; display: block; margin-bottom: 20px; }
    .empty-state h3 { color: #0C4A6E; margin: 0 0 8px; }
    .empty-state p { color: #64748B; }
    .loading { text-align: center; padding: 60px; color: #64748B; }
  `]
})
export class NotificationsComponent implements OnInit {
  loading = signal(false);
  notifications = () => this.notificationService.notifications();
  unreadCount = () => this.notificationService.unreadCount();

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.notificationService.getNotifications();
  }

  markAsRead(id: number): void {
    this.notificationService.markAsRead(id);
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead();
  }

  deleteNotification(id: number): void {
    this.notificationService.deleteNotification(id);
  }

  onNotificationClick(notification: Notification): void {
    if (!notification.isRead) {
      this.markAsRead(notification.id);
    }
    if (notification.link) {
      window.location.href = notification.link;
    }
  }

  getNotificationIcon(type: string): string {
    const icons: Record<string, string> = {
      document_uploaded: '📤',
      document_approved: '✅',
      document_rejected: '❌',
      document_archived: '🗄️',
      comment: '💬',
      mention: '@',
      system: '⚙️',
      default_notif: '🔔'
    };
    return icons[type] || icons['default_notif'];
  }

  formatDate(date: string | Date): string {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'À l\'instant';
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (hours < 24) return `Il y a ${hours}h`;
    if (days < 7) return `Il y a ${days}j`;
    
    return d.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}
