// src/app/features/contacts/contacts.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Contact {
  id: number;
  store_id?: number;
  name: string;
  phone: string;
  email?: string;
  status: string;
  tags?: string[]; // backend does not return tags directly; UI will manage locally
  created_at?: string;
}

export interface PaginatedResponse {
  success: boolean;
  data: Contact[];
}

export interface SingleResponse {
  success: boolean;
  data: Contact;
}

export interface BulkTagsResponse {
  success: boolean;
  tagsAdded: number;
}

export interface BulkStatusResponse {
  success: boolean;
  updated: number;
}

export interface ImportResponse {
  success: boolean;
  imported: number;
  skipped: number;
}

@Injectable({ providedIn: 'root' })
export class ContactsService {
  private readonly baseUrl = 'http://localhost:5000/api/contacts';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  /** GET /api/contacts */
  getContacts(params?: { search?: string; status?: string; page?: number; limit?: number }): Observable<PaginatedResponse> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          httpParams = httpParams.set(k, String(v));
        }
      });
    }
    return this.http.get<PaginatedResponse>(this.baseUrl, { params: httpParams, headers: this.getAuthHeaders() });
  }

  /** POST /api/contacts */
  createContact(payload: { name: string; phone: string; email?: string; status?: string }): Observable<SingleResponse> {
    return this.http.post<SingleResponse>(this.baseUrl, payload, { headers: this.getAuthHeaders() });
  }

  /** POST /api/contacts/import */
  importContacts(file: File): Observable<ImportResponse> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ImportResponse>(`${this.baseUrl}/import`, form, { headers: this.getAuthHeaders() });
  }

  /** POST /api/contacts/bulk-tags */
  bulkUpdateTags(ids: number[], tags: string[]): Observable<BulkTagsResponse> {
    return this.http.post<BulkTagsResponse>(`${this.baseUrl}/bulk-tags`, { ids, tags }, { headers: this.getAuthHeaders() });
  }

  /** POST /api/contacts/bulk-status */
  bulkUpdateStatus(ids: number[], status: string): Observable<BulkStatusResponse> {
    return this.http.post<BulkStatusResponse>(`${this.baseUrl}/bulk-status`, { ids, status }, { headers: this.getAuthHeaders() });
  }
}
