import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Wait until session bootstrap finishes
  const start = Date.now();
  while (!auth.ready() && Date.now() - start < 4000) {
    await new Promise((r) => setTimeout(r, 40));
  }

  if (!auth.configured) {
    return router.createUrlTree(['/setup']);
  }
  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }
  return true;
};

export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const start = Date.now();
  while (!auth.ready() && Date.now() - start < 4000) {
    await new Promise((r) => setTimeout(r, 40));
  }
  if (!auth.configured) {
    return router.createUrlTree(['/setup']);
  }
  if (auth.isLoggedIn()) {
    return router.createUrlTree(['/app']);
  }
  return true;
};
