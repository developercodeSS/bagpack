import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // 1. Client-Side Rendered (CSR) - Authenticated / Session-dependent / LocalStorage routes
  { path: '',                   renderMode: RenderMode.Client },
  { path: 'home',               renderMode: RenderMode.Client },
  { path: 'cart',               renderMode: RenderMode.Client },
  { path: 'checkout',           renderMode: RenderMode.Client },
  { path: 'profile',            renderMode: RenderMode.Client },
  { path: 'order/:id',          renderMode: RenderMode.Client },
  { path: 'auth/otp',           renderMode: RenderMode.Client },
  { path: 'auth/new-password',  renderMode: RenderMode.Client },
  { path: 'admin',              renderMode: RenderMode.Client },
  { path: 'admin/**',           renderMode: RenderMode.Client },

  // 2. Server-Side Rendered (SSR) - Dynamic catalogs & parametrized SEO-critical pages
  { path: 'products',           renderMode: RenderMode.Server },
  { path: 'product',            renderMode: RenderMode.Server },
  { path: 'blog/:id',           renderMode: RenderMode.Server },

  // 3. Prerendered (SSG) - Static and landing pages (fallback default)
  { path: 'about',              renderMode: RenderMode.Prerender },
  { path: 'blog',               renderMode: RenderMode.Prerender },
  { path: 'find-store',         renderMode: RenderMode.Prerender },
  { path: 'auth/login',         renderMode: RenderMode.Prerender },
  { path: 'auth/register',      renderMode: RenderMode.Prerender },
  { path: 'auth/forgot',        renderMode: RenderMode.Prerender },

  // Global fallback (prerender any other unmatched static paths)
  { path: '**',                 renderMode: RenderMode.Prerender },
];
