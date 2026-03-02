import { Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';

export interface Notification {
  id: number;
  userId: number;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface NotificationResponse {
  success: boolean;
  data: Notification[];
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  notifications = signal<Notification[]>([]);
  unreadCount = signal<number>(0);
  loading = signal<boolean>(false);

  constructor(private api: ApiService) {}

  getNotifications(): void {
    this.loading.set(true);
    this.api.get<NotificationResponse>('/notifications').subscribe({
      next: (response) => {
        if (response.success) {
          this.notifications.set(response.data);
          this.unreadCount.set(response.data.filter(n => !n.isRead).length);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  markAsRead(id: number): void {
    this.api.post<{success: boolean}>(`/notifications/${id}/read`, {}).subscribe({
      next: (response) => {
        if (response.success) {
          this.getNotifications();
        }
      }
    });
  }

  markAllAsRead(): void {
    this.api.post<{success: boolean}>('/notifications/read-all', {}).subscribe({
      next: (response) => {
        if (response.success) {
          this.getNotifications();
        }
      }
    });
  }

  deleteNotification(id: number): void {
    this.api.delete<{success: boolean}>(`/notifications/${id}`).subscribe({
      next: (response) => {
        if (response.success) {
          this.getNotifications();
        }
      }
    });
  }
}
