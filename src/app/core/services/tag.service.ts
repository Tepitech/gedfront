import { Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import { Tag } from '../models/document.model';

export interface TagResponse {
  success: boolean;
  data: Tag | Tag[];
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TagService {
  tags = signal<Tag[]>([]);
  loading = signal<boolean>(false);

  constructor(private api: ApiService) {}

  getTags(): void {
    this.loading.set(true);
    this.api.get<TagResponse>('/tags').subscribe({
      next: (response) => {
        if (response.success) {
          this.tags.set(Array.isArray(response.data) ? response.data : [response.data]);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  createTag(data: { name: string; color?: string }): void {
    this.loading.set(true);
    this.api.post<TagResponse>('/tags', data).subscribe({
      next: (response) => {
        if (response.success) {
          this.getTags();
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  updateTag(id: number, data: { name?: string; color?: string }): void {
    this.loading.set(true);
    this.api.put<TagResponse>(`/tags/${id}`, data).subscribe({
      next: (response) => {
        if (response.success) {
          this.getTags();
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  deleteTag(id: number): void {
    this.loading.set(true);
    this.api.delete<TagResponse>(`/tags/${id}`).subscribe({
      next: (response) => {
        if (response.success) {
          this.getTags();
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
