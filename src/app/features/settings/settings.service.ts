import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface StoreSettings {
  store_name: string;
  website: string;
  industry: string;
}

export interface WhatsAppAccount {
  display_name: string;
  verified_phone_number: string;
  profile_photo: string | null;
  waba_id: string;
  quality_rating: string;
  messaging_limit: string;
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly baseUrl = 'http://localhost:5000/api/settings';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  /** GET store settings */
  getStoreSettings(): Observable<StoreSettings> {
    // Backend route is GET '/' under /api/settings
    return this.http.get<StoreSettings>(`${this.baseUrl}`, { headers: this.getAuthHeaders() });
  }

  /** POST store settings (update) */
  updateStoreSettings(payload: StoreSettings): Observable<any> {
    // Backend expects POST '/' for updating/creating store settings
    return this.http.post<any>(`${this.baseUrl}`, payload, { headers: this.getAuthHeaders() });
  }

  /** GET WhatsApp account status */
  getWhatsAppAccount(): Observable<WhatsAppAccount> {
    // Backend route is GET '/whatsapp/status'
    return this.http.get<WhatsAppAccount>(`${this.baseUrl}/whatsapp/status`, { headers: this.getAuthHeaders() });
  }

  /** POST connect WhatsApp */
  connectWhatsApp(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/whatsapp/connect`, payload, { headers: this.getAuthHeaders() });
  }

  /** POST disconnect WhatsApp */
  disconnectWhatsApp(): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/whatsapp/disconnect`, {}, { headers: this.getAuthHeaders() });
  }
}
