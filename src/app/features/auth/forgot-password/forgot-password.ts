import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  email = signal('');
  isLoading = signal(false);
  successMessage = signal('');

  private router = inject(Router);

  sendResetInstructions() {
    this.isLoading.set(true);
    this.successMessage.set('');

    setTimeout(() => {
      this.isLoading.set(false);
      this.successMessage.set('If an account exists, reset instructions will be sent to your email.');
    }, 700);
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
