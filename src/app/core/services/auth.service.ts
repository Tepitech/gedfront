import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { User, AuthResponse, LoginRequest, RegisterRequest } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUser = signal<User | null>(null);
  private token = signal<string | null>(null);
  private isAuthenticated = signal<boolean>(false);

  user = computed(() => this.currentUser());
  authenticated = computed(() => this.isAuthenticated());

  constructor(
    private api: ApiService,
    private router: Router
  ) {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    const storedToken = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      this.token.set(storedToken);
      this.currentUser.set(JSON.parse(storedUser));
      this.isAuthenticated.set(true);
    }
  }

  login(credentials: LoginRequest): void {
    this.api.post<AuthResponse>('/auth/login', credentials).subscribe({
      next: (response) => {
        if (response.success) {
          this.setSession(response.data);
          this.router.navigate(['/dashboard']);
        }
      },
      error: (error) => {
        console.error('Login error:', error);
        throw error;
      }
    });
  }

  register(data: RegisterRequest): void {
    this.api.post<AuthResponse>('/auth/register', data).subscribe({
      next: (response) => {
        if (response.success) {
          this.setSession(response.data);
          this.router.navigate(['/dashboard']);
        }
      },
      error: (error) => {
        console.error('Register error:', error);
        throw error;
      }
    });
  }

  private setSession(authResult: any): void {
    const { user, accessToken } = authResult;
    this.currentUser.set(user);
    this.token.set(accessToken);
    this.isAuthenticated.set(true);

    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('user', JSON.stringify(user));
  }

  logout(): void {
    this.currentUser.set(null);
    this.token.set(null);
    this.isAuthenticated.set(false);

    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');

    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return this.token();
  }

  hasPermission(permission: string): boolean {
    const user = this.currentUser();
    if (!user || !user.role) return false;
    
    const rolePermissions: Record<string, string[]> = {
      admin: ['users:read', 'users:create', 'users:update', 'users:delete', 'documents:read', 'documents:create', 'documents:update', 'documents:delete', 'documents:approve', 'documents:download', 'documents:preview', 'categories:read', 'categories:create', 'categories:update', 'categories:delete', 'audit:read', 'settings:manage'],
      manager: ['users:read', 'documents:read', 'documents:create', 'documents:update', 'documents:delete', 'documents:approve', 'documents:download', 'documents:preview', 'categories:read', 'categories:create', 'categories:update', 'categories:delete', 'audit:read'],
      user: ['documents:read', 'documents:create', 'documents:update', 'documents:download', 'documents:preview', 'categories:read'],
      guest: ['documents:read', 'documents:preview']
    };

    return rolePermissions[user.role.name]?.includes(permission) || false;
  }

  refreshToken(): void {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      this.api.post('/auth/refresh', { refreshToken }).subscribe({
        next: (response: any) => {
          if (response.success) {
            localStorage.setItem('accessToken', response.data.accessToken);
            this.token.set(response.data.accessToken);
          }
        },
        error: () => {
          this.logout();
        }
      });
    }
  }
}
