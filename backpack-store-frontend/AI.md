# PICCOLLO Backpack Store - Frontend AI Guidelines

This document provides specialized guidelines and conventions for AI coding agents modifying or extending the **PICCOLLO Angular 19 SSR** frontend client.

---

## 🎒 Standalone Component Standards

Our frontend utilizes Angular **Standalone Components** to maximize performance, chunking, and logical cohesion.

### 1. File Structure
* Main pages are built as self-contained standalone components in the `src/app/pages/` folder.
* Whenever possible, templates and stylesheet arrays are maintained **inline** inside the `@Component` decorator to keep the page structure unified, easy to refactor, and extremely fast to load:
  ```typescript
  @Component({
    selector: 'app-component-name',
    standalone: true,
    imports: [NgFor, NgIf, AsyncPipe, RouterLink, FormsModule],
    template: `...`,
    styles: [`...`]
  })
  export class CustomComponent implements OnInit { ... }
  ```

---

## 🍪 Cookie-Based SSR Hydration Protocols

Because the application is rendered on a Node server (SSR) before delivery to the browser, AI agents must strictly follow our cookie hydration design:

### 1. Injected REQUEST Providers
* In [app.config.ts](file:///d:/my%20project/Personal%20Project/backpack-store/backpack-store-frontend/src/app/app.config.ts), we inject the Express `REQUEST` object under a token `'REQUEST'` during SSR.
* Inside services or components that load session data, inject this REQUEST dynamically to retrieve headers while on the server:
    ```typescript
    constructor(
      @Optional() @Inject('REQUEST') private request: any
    ) {}
    ```

### 2. Accessing Cookies Safely
* **Do NOT use `localStorage` during initial boot or guards**: `localStorage` is undefined on the server, causing server pre-rendering crashes.
* Use `AuthService`'s cookie parsing utility `getCookie('cookieName')` which checks context:
  - If running in the browser: reads `document.cookie`.
  - If running on the server: reads `request.headers.cookie`.
* This guarantees layout-stable, flicker-free rendering of user information (like the header name) directly inside the server-rendered HTML.

---

## 🎨 Tailwind CSS & Styling Rules

To keep the template rendering robust and warning-free, avoid arbitrary property-binding conflicts:

### 1. No Arbitrary Brackets in Binding
* **The Problem**: Using arbitrary Tailwind CSS values containing brackets or slashes inside Angular property bindings (e.g. `[class.shadow-[0_4px_20px_rgba(0,0,0,0.06)]]="cond"` or `[class.bg-[#fbf]/10]="cond"`) confuses the Angular template compiler parser.
* **The Solution**: Always bind standard, clean CSS classes and define their properties in the component's `styles: [...]` decorator array.
* **Incorrect**:
  ```html
  <div [class.shadow-[0_4px_20px_rgba(28,56,41,0.06)]]="selectedId === item.id">
  ```
* **Correct**:
  ```html
  <div [class.checkout-active-card]="selectedId === item.id">
  ```
  ```typescript
  styles: [`
    .checkout-active-card {
      box-shadow: 0 4px 20px rgba(28, 56, 41, 0.06) !important;
      border-color: #1c3829 !important;
    }
  `]
  ```

---

## 🔄 Subscription & State Management

### 1. Mitigate Multiple BehaviorSubject Emissions
* `AuthService.user$` emits a session state synchronously and an updated, fresh session asynchronously during boot.
* Downstream components loading personal records must block redundant fetches. Introduce an ID tracking parameter to ensure APIs are loaded strictly once:
  ```typescript
  private loadedUserId: string | null = null;

  this.auth.user$.subscribe(user => {
    if (user && this.loadedUserId !== user.id) {
      this.loadedUserId = user.id;
      this.loadUserData(); // Query only on actual user change
    }
  });
  ```

### 2. Browser Environment Checks
* During server-side rendering, browser-only APIs (like `window`, `document`, `localStorage`) are undefined. Always wrap such calls in safety guards:
  ```typescript
  private isBrowser(): boolean {
    return typeof window !== 'undefined';
  }
  ```
