import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, take } from 'rxjs/operators';

export const authGuard: CanActivateFn = (route, state) => {
  // If running on the server during SSR, allow navigation so we don't forcefully
  // redirect the SSR pre-render to the login page. The client-side guard will
  // execute immediately after boot and handle the actual redirect if unauthenticated.
  if (typeof window === 'undefined') {
    return true;
  }

  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.user$.pipe(
    take(1),
    map(user => {
      if (user) {
        if (user.role === 'admin') {
          // Admins should not access user-role authenticated storefront routes
          // Redirect them to their administrative workspace dashboard
          return router.createUrlTree(['/admin/dashboard']);
        }
        return true;
      } else {
        // Redirect to login page and store the attempted URL for redirecting after successful login
        return router.createUrlTree(['/auth/login'], {
          queryParams: { returnUrl: state.url }
        });
      }
    })
  );
};
