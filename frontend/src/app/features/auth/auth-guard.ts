import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(Auth);
  const router = inject(Router);
  // If the in-memory flag is false, check for a stored JWT token
  if (authService.isAuthenticated()) {
    return true;
  }
  const token = localStorage.getItem('token');
  if (token) {
    // Assume token is valid; set flag and allow navigation
    authService.isAuthenticated.set(true);
    return true;
  }
  router.navigate(['/login']);
  return false;
};
