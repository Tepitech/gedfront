import { Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import { Document } from '../models/document.model';

export interface SearchResult {
  id: number;
  title: string;
  originalName: string;
  excerpt?: string;
  score?: number;
  category?: string;
  createdAt: string;
}

export interface SearchResponse {
  success: boolean;
  data: {
    results: SearchResult[];
    total: number;
    queryTime: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  results = signal<SearchResult[]>([]);
  loading = signal<boolean>(false);
  total = signal<number>(0);
  queryTime = signal<number>(0);

  constructor(private api: ApiService) {}

  search(params: {
    search?: string;
    type?: string;
    categoryId?: number;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
  }): void {
    this.loading.set(true);
    this.api.get<SearchResponse>('/search', params).subscribe({
      next: (response) => {
        if (response.success) {
          this.results.set(response.data.results);
          this.total.set(response.data.total);
          this.queryTime.set(response.data.queryTime);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  advancedSearch(params: {
    search?: string;
    type?: string;
    categoryId?: number;
    dateFrom?: string;
    dateTo?: string;
    sizeMin?: number;
    sizeMax?: number;
    status?: string;
    uploadedBy?: number;
    page?: number;
    limit?: number;
  }): void {
    this.loading.set(true);
    this.api.get<SearchResponse>('/search/advanced', params).subscribe({
      next: (response) => {
        if (response.success) {
          this.results.set(response.data.results);
          this.total.set(response.data.total);
          this.queryTime.set(response.data.queryTime);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
