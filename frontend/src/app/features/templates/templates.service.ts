// src/app/features/templates/templates.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TemplateItem {
  id: string;
  name: string;
  status: 'approved' | 'pending' | 'rejected';
  category: string;
  language: string;
  body: string;
  headerType?: 'none' | 'image' | 'video';
  headerFileUrl?: string;
  description?: string;
}

export interface TemplatesResponse {
  success: boolean;
  data: TemplateItem[];
}

export interface TemplateCreatePayload {
  name: string;
  category: string;
  language: string;
  body: string;
  headerType?: 'none' | 'image' | 'video';
  headerFileUrl?: string;
}

export interface TemplateUpdatePayload extends TemplateCreatePayload {}

@Injectable({ providedIn: 'root' })
export class TemplatesService {
  private readonly baseUrl = 'http://localhost:5000/api/templates';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  /** GET /api/templates */
  getTemplates(params?: { [key: string]: any }): Observable<TemplatesResponse> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          httpParams = httpParams.set(k, String(v));
        }
      });
    }
    return this.http.get<TemplatesResponse>(this.baseUrl, {
      params: httpParams,
      headers: this.getAuthHeaders(),
    });
  }

  /** POST /api/templates */
  createTemplate(payload: TemplateCreatePayload): Observable<any> {
    return this.http.post<any>(this.baseUrl, payload, { headers: this.getAuthHeaders() });
  }

  /** PUT /api/templates/:id */
  updateTemplate(id: string, payload: TemplateUpdatePayload): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, payload, { headers: this.getAuthHeaders() });
  }

  /** DELETE /api/templates/:id */
  deleteTemplate(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`, { headers: this.getAuthHeaders() });
  }
}
