export interface Document {
  id: number;
  title: string;
  filename: string;
  originalName: string;
  mimeType: string;
  extension: string;
  size: number;
  path: string;
  checksum?: string;
  categoryId?: number;
  category?: Category;
  uploadedBy: number;
  uploader?: User;
  status: DocumentStatus;
  isArchived: boolean;
  isDeleted: boolean;
  deletedAt?: Date;
  archivedAt?: Date;
  ocrText?: string;
  metadata?: any;
  tags?: Tag[];
  versions?: DocumentVersion[];
  createdAt: Date;
  updatedAt: Date;
}

export type DocumentStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'archived';

export interface DocumentVersion {
  id: number;
  documentId: number;
  versionNumber: number;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  changeDescription?: string;
  uploadedBy: number;
  uploader?: User;
  createdAt: Date;
}

export interface Category {
  id: number;
  name: string;
  parentId?: number;
  parent?: Category;
  description?: string;
  path: string;
  icon?: string;
  color?: string;
  sortOrder: number;
  createdBy: number;
  creator?: User;
  isSystem: boolean;
  children?: Category[];
  documentCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Tag {
  id: number;
  name: string;
  color: string;
  createdAt: Date;
}

export interface DocumentMetadata {
  id: number;
  documentId: number;
  keyName: string;
  keyValue: string;
  createdAt: Date;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: {
    documents?: T[];
    pagination: Pagination;
  };
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}
