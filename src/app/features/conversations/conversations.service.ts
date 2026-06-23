import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BackendMessage {
  id: number;
  conversation_id: number;
  direction: 'incoming' | 'outgoing';
  content: string;
  sent_at: string;
}

export interface BackendConversation {
  id: number;
  contact_id: number;
  contact_name: string;
  contact_phone: string;
  created_at: string;
  last_message_at: string;
}

export interface ConversationsResponse {
  success: boolean;
  data: BackendConversation[];
}

export interface MessagesResponse {
  success: boolean;
  data: BackendMessage[];
}

export interface ConversationDetailsResponse {
  success: boolean;
  data: {
    conversation: BackendConversation;
    messages: BackendMessage[];
  };
}

@Injectable({ providedIn: 'root' })
export class ConversationsService {
  private readonly baseUrl = 'http://localhost:5000/api/conversations';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  getConversations(params?: { search?: string; page?: number; limit?: number }): Observable<ConversationsResponse> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          httpParams = httpParams.set(k, String(v));
        }
      });
    }
    return this.http.get<ConversationsResponse>(this.baseUrl, { params: httpParams, headers: this.getAuthHeaders() });
  }

  getConversationDetails(id: number): Observable<ConversationDetailsResponse> {
    return this.http.get<ConversationDetailsResponse>(`${this.baseUrl}/${id}`, { headers: this.getAuthHeaders() });
  }

  getMessages(id: number, params?: { page?: number; limit?: number }): Observable<MessagesResponse> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          httpParams = httpParams.set(k, String(v));
        }
      });
    }
    return this.http.get<MessagesResponse>(`${this.baseUrl}/${id}/messages`, { params: httpParams, headers: this.getAuthHeaders() });
  }

  createOutgoingMessage(id: number, content: string): Observable<{ success: boolean; data: BackendMessage }> {
    return this.http.post<{ success: boolean; data: BackendMessage }>(`${this.baseUrl}/${id}/outgoing`, { content }, { headers: this.getAuthHeaders() });
  }
}
