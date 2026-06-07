import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email = signal('');
  password = signal('');
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  private authService = inject(Auth);
  private router = inject(Router);

  async login() {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    try {
      const success = await this.authService.login(this.email(), this.password());
      if (success) {
        this.successMessage.set('Login successful! Redirecting...');
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 800);
      } else {
        this.errorMessage.set('Invalid credentials. Please try again.');
      }
    } catch (error) {
      this.errorMessage.set('An error occurred during login. Please try again later.');
    } finally {
      this.isLoading.set(false);
    }
  }

  goToForgotPassword() {
    this.router.navigate(['/forgot-password']);
  }
}
