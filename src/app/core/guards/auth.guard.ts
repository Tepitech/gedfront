import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Helper function to check if user is authenticated by checking localStorage directly
// This avoids race conditions when AuthService signals haven't been initialized yet
const isAuthenticatedFromStorage = (): boolean => {
  const token = localStorage.getItem('accessToken');
  const user = localStorage.getItem('user');
  return !!(token && user);
};

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // First check localStorage directly to avoid race conditions
  if (isAuthenticatedFromStorage()) {
    return true;
  }

  // Fallback to AuthService signal check (in case token was just set)
  if (authService.authenticated()) {
    return true;
  }

  router.navigate(['/auth/login'], { 
    queryParams: { returnUrl: state.url } 
  });
  return false;
};

export const guestGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Check localStorage directly first
  if (!isAuthenticatedFromStorage()) {
    return true;
  }

  // Fallback to AuthService signal check
  if (!authService.authenticated()) {
    return true;
  }

  router.navigate(['/dashboard']);
  return false;
};

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const requiredRoles = route.data['roles'] as string[];
  
  // Check localStorage directly first
  if (!isAuthenticatedFromStorage()) {
    router.navigate(['/auth/login']);
    return false;
  }

  // Fallback to AuthService signal check
  if (!authService.authenticated()) {
    router.navigate(['/auth/login']);
    return false;
  }

  const user = authService.user();
  if (user && user.role && requiredRoles.includes(user.role.name)) {
    return true;
  }

  router.navigate(['/dashboard']);
  return false;
};
