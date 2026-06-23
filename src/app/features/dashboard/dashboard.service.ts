import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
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

  /** Fetch all counts in parallel */
  getStats(): Observable<Stats> {
    const contacts$ = this.http.get<any[]>('/api/contacts').pipe(map(arr => arr.length));
    const templates$ = this.http.get<any[]>('/api/templates').pipe(map(arr => arr.length));
    const campaigns$ = this.http.get<any[]>('/api/campaigns').pipe(map(arr => arr.length));
    const conversations$ = this.http.get<any[]>('/api/conversations').pipe(map(arr => arr.length));

    return forkJoin({ contacts: contacts$, templates: templates$, campaigns: campaigns$, conversations: conversations$ });
  }
}
