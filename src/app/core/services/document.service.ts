import { Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { Document, Category, Tag, Pagination } from '../models/document.model';

export interface DocumentListResponse {
  success: boolean;
  data: {
    documents: Document[];
    pagination: Pagination;
  };
}

export interface DocumentResponse {
  success: boolean;
  data: Document;
  message?: string;
}

export interface CategoryResponse {
  success: boolean;
  data: Category[];
}

export interface StatsResponse {
  success: boolean;
  data: {
    totalDocuments: number;
    totalCategories: number;
    pendingApproval: number;
    approved: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  documents = signal<Document[]>([]);
  categories = signal<Category[]>([]);
  tags = signal<Tag[]>([]);
  loading = signal<boolean>(false);
  stats = signal<{
    totalDocuments: number;
    totalCategories: number;
    pendingApproval: number;
    approved: number;
  }>({
    totalDocuments: 0,
    totalCategories: 0,
    pendingApproval: 0,
    approved: 0
  });
  pagination = signal<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });

  constructor(
    private api: ApiService,
    private authService: AuthService
  ) {}

  getDocuments(params?: {
    page?: number;
    limit?: number;
    search?: string;
    categoryId?: number;
    status?: string;
    fromDate?: string;
    toDate?: string;
  }): void {
    this.loading.set(true);
    this.api.get<DocumentListResponse>('/documents', params).subscribe({
      next: (response) => {
        if (response.success) {
          this.documents.set(response.data.documents);
          this.pagination.set(response.data.pagination);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  getDocumentById(id: number): void {
    this.loading.set(true);
    this.api.get<DocumentResponse>(`/documents/${id}`).subscribe({
      next: (response) => {
        if (response.success) {
          this.documents.set([response.data]);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  getDocumentPreview(id: number): Observable<Blob> {
    return this.api.getBlob(`/documents/${id}/preview`);
  }

  uploadDocument(file: File, metadata: {
    title?: string;
    categoryId?: number;
    tags?: number[];
    status?: string;
  }): void {
    const formData = new FormData();
    formData.append('file', file);
    if (metadata.title) formData.append('title', metadata.title);
    if (metadata.categoryId) formData.append('categoryId', metadata.categoryId.toString());
    if (metadata.tags) formData.append('tags', JSON.stringify(metadata.tags));
    if (metadata.status) formData.append('status', metadata.status);

    this.loading.set(true);
    this.api.upload<DocumentResponse>('/documents', formData).subscribe({
      next: (response) => {
        if (response.success) {
          this.getDocuments();
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  updateDocument(id: number, data: Partial<Document>): void {
    this.loading.set(true);
    this.api.put<DocumentResponse>(`/documents/${id}`, data).subscribe({
      next: (response) => {
        if (response.success) {
          this.getDocuments();
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  deleteDocument(id: number, permanent: boolean = false): void {
    this.loading.set(true);
    this.api.delete<DocumentResponse>(`/documents/${id}?permanent=${permanent}`).subscribe({
      next: (response) => {
        if (response.success) {
          this.getDocuments();
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  restoreDocument(id: number): void {
    this.api.post<DocumentResponse>(`/documents/${id}/restore`, {}).subscribe({
      next: (response) => {
        if (response.success) {
          this.getDocuments();
        }
      }
    });
  }

  archiveDocument(id: number): void {
    this.api.post<DocumentResponse>(`/documents/${id}/archive`, {}).subscribe({
      next: (response) => {
        if (response.success) {
          this.getDocuments();
        }
      }
    });
  }

  approveDocument(id: number, comments?: string): void {
    this.api.post<DocumentResponse>(`/documents/${id}/approve`, { comments }).subscribe({
      next: (response) => {
        if (response.success) {
          this.getDocuments();
        }
      }
    });
  }

  rejectDocument(id: number, reason: string): void {
    this.api.post<DocumentResponse>(`/documents/${id}/reject`, { reason }).subscribe({
      next: (response) => {
        if (response.success) {
          this.getDocuments();
        }
      }
    });
  }

  downloadDocument(id: number, filename: string): void {
    this.api.download(`/documents/${id}/download`, filename);
  }

  previewDocument(id: number): string {
    const token = this.authService.getToken();
    return `${this.api.baseUrl}/documents/${id}/preview?token=${token}`;
  }

  // Categories - Get all categories for dropdowns
  getCategories(): void {
    this.loading.set(true);
    this.api.get<CategoryResponse>('/categories').subscribe({
      next: (response) => {
        if (response.success) {
          this.categories.set(response.data);
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading categories:', err);
        this.loading.set(false);
      }
    });
  }

  // Tags
  getTags(): void {
    this.api.get<{success: boolean; data: Tag[]}>('/tags').subscribe({
      next: (response) => {
        if (response.success) {
          this.tags.set(response.data);
        }
      }
    });
  }

  // Stats for dashboard
  getStats(): void {
    this.loading.set(true);
    this.api.get<StatsResponse>('/documents/stats').subscribe({
      next: (response) => {
        if (response.success) {
          this.stats.set({
            totalDocuments: response.data.totalDocuments,
            totalCategories: response.data.totalCategories,
            pendingApproval: response.data.pendingApproval,
            approved: response.data.approved
          });
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
