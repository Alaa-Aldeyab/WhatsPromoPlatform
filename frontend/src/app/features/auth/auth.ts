import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

/**
 * Auth service handling login, logout and authentication state.
 * Uses JWT token stored in localStorage.
 */
@Injectable({
  providedIn: 'root',
})
export class Auth {
  /** Signal representing authentication state */
  isAuthenticated = signal(false);

  /** HttpClient injected for making API calls */
  private http = inject(HttpClient);

  /** Backend login endpoint */
  private readonly loginUrl = 'http://localhost:5000/api/users/login';

  constructor() {
    const token = localStorage.getItem('token');
    if (token) {
      this.isAuthenticated.set(true);
    }
  }

  /**
   * Perform login against the backend.
   * Stores the returned JWT token under the localStorage key "token".
   * Returns a Promise<boolean> indicating success.
   */
  async login(email: string, password: string): Promise<boolean> {
    try {
      const response: any = await firstValueFrom(
        this.http.post(this.loginUrl, { email, password })
      );
      if (response && response.success && response.token) {
        // Save JWT token
        localStorage.setItem('token', response.token);
        this.isAuthenticated.set(true);
        return true;
      }
      this.isAuthenticated.set(false);
      return false;
    } catch (err) {
      this.isAuthenticated.set(false);
      return false;
    }
  }

  /** Clear authentication state and token */
  logout(): void {
    localStorage.removeItem('token');
    this.isAuthenticated.set(false);
  }
}
