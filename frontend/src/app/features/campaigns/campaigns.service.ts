// src/app/features/campaigns/campaigns.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Campaign {
  id: number;
  name: string;
  status: 'Sent' | 'Scheduled' | 'Draft' | 'Failed';
  recipients_count: number;
  scheduled_at: string | null;
}

export interface CampaignsResponse {
  success: boolean;
  data: Campaign[];
}

export interface CampaignCreatePayload {
  name: string;
  template_id?: string;
  status: 'Sent' | 'Scheduled' | 'Draft' | 'Failed';
  schedule_type: string;
  scheduled_at: string | null;
  contact_ids: number[];
}

export interface CampaignUpdatePayload {
  name: string;
  template_id?: string;
  status: 'Sent' | 'Scheduled' | 'Draft' | 'Failed';
  schedule_type: string;
  scheduled_at: string | null;
  contact_ids: number[];
}

@Injectable({ providedIn: 'root' })
export class CampaignsService {
  private readonly baseUrl = 'http://localhost:5000/api/campaigns';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  /** GET /api/campaigns */
  getCampaigns(params?: { [key: string]: any }): Observable<CampaignsResponse> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          httpParams = httpParams.set(k, String(v));
        }
      });
    }
    return this.http.get<CampaignsResponse>(this.baseUrl, { params: httpParams, headers: this.getAuthHeaders() });
  }

  /** POST /api/campaigns */
  createCampaign(payload: CampaignCreatePayload): Observable<any> {
    return this.http.post<any>(this.baseUrl, payload, { headers: this.getAuthHeaders() });
  }

  /** PUT /api/campaigns/:id */
  updateCampaign(id: number, payload: CampaignUpdatePayload): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, payload, { headers: this.getAuthHeaders() });
  }

  /** DELETE /api/campaigns/:id */
  deleteCampaign(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`, { headers: this.getAuthHeaders() });
  }
}
