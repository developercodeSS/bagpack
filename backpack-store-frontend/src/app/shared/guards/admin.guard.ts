import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, take } from 'rxjs/operators';

export const adminGuard: CanActivateFn = (route, state) => {
  // If running on the server during SSR, allow navigation so we don't forcefully
  // redirect the SSR pre-render. The client-side guard will execute immediately
  // after boot and handle the actual redirect if unauthorized.
  if (typeof window === 'undefined') {
    return true;
  }

  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.user$.pipe(
    take(1),
    map(user => {
      if (user && user.role === 'admin') {
        return true;
      } else {
        // Redirect to admin login page and store the attempted URL
        return router.createUrlTree(['/admin/auth/login'], {
          queryParams: { returnUrl: state.url }
        });
      }
    })
  );
};
