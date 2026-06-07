import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  isAuthenticated = signal(false);

  async login(email: string, password: string):Promise<boolean> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Mock API authentication validation
    if (email === 'admin' && password === '1234') {
      this.isAuthenticated.set(true);
      return true;
    }
    
    this.isAuthenticated.set(false);
    return false;
  }

  logout() {
    this.isAuthenticated.set(false);
  }
}
