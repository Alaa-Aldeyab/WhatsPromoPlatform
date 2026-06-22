import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
  @Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, NgIf],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class Signup {
  email = signal('');
  password = signal('');
  confirmPassword = signal('');
  successMessage = signal('');
  errorMessage = signal('');

  signup() {
    this.successMessage.set('Signup is not implemented yet.');
    if (this.password() !== this.confirmPassword()) {
      this.errorMessage.set('Passwords do not match.');
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('Signup submitted. Please implement your registration flow.');
  }
}
