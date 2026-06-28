import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';

interface Stats {
  contacts: number;
  templates: number;
  campaigns: number;
  conversations: number;
}

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  /** Fetch all counts in parallel */
  getStats(): Observable<Stats> {
    const contacts$ = this.http.get<any>('http://localhost:5000/api/contacts', { headers: this.getAuthHeaders() }).pipe(
      map(resp => {
        if (resp && typeof resp === 'object' && 'pagination' in resp && typeof (resp as any).pagination.total === 'number') {
          return (resp as any).pagination.total;
        }
        if (Array.isArray(resp)) return resp.length;
        if (resp && typeof resp === 'object' && 'data' in resp && Array.isArray((resp as any).data)) return (resp as any).data.length;
        return 0;
      })
    );
    const templates$ = this.http.get<any>('http://localhost:5000/api/templates', { headers: this.getAuthHeaders() }).pipe(map(resp => {
      if (Array.isArray(resp)) return resp.length;
      if (resp && typeof resp === 'object' && 'data' in resp && Array.isArray((resp as any).data)) return (resp as any).data.length;
      return 0;
    }));
    const campaigns$ = this.http.get<any>('http://localhost:5000/api/campaigns', { headers: this.getAuthHeaders() }).pipe(map(resp => {
      if (Array.isArray(resp)) return resp.length;
      if (resp && typeof resp === 'object' && 'data' in resp && Array.isArray((resp as any).data)) return (resp as any).data.length;
      return 0;
    }));
    const conversations$ = this.http.get<any>('http://localhost:5000/api/conversations', { headers: this.getAuthHeaders() }).pipe(map(resp => {
      if (Array.isArray(resp)) return resp.length;
      if (resp && typeof resp === 'object' && 'data' in resp && Array.isArray((resp as any).data)) return (resp as any).data.length;
      return 0;
    }));

    return forkJoin({ contacts: contacts$, templates: templates$, campaigns: campaigns$, conversations: conversations$ });
  }
}
