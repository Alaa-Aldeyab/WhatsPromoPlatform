import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface WhatsAppSendResponse {
  success: boolean;
  message: string;
  data?: any;
  error?: any;
}

@Injectable({ providedIn: 'root' })
export class WhatsAppService {
  private readonly baseUrl = 'http://localhost:5000/api/whatsapp';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  sendWhatsAppMessage(to: string, message: string): Observable<WhatsAppSendResponse> {
    return this.http.post<WhatsAppSendResponse>(
      `${this.baseUrl}/send`,
      { to, message },
      { headers: this.getAuthHeaders() }
    );
  }
}
