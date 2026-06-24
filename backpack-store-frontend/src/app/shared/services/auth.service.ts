import { Injectable, Inject, Optional } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private API_URL = environment.apiUrl;
  private _user$ = new BehaviorSubject<AuthUser | null>(null);

  // Centralized Google Client ID
  readonly GOOGLE_CLIENT_ID = '969165925983-tjenpqfla5kjuc7pqp5ge51crj64h76b.apps.googleusercontent.com';

  readonly user$ = this._user$.asObservable();
  readonly isLoggedIn$ = this._user$.pipe(map(u => u !== null));

  /** Temporarily stores the email between login → OTP steps */
  pendingEmail = '';

  /** Temporarily stores the email for forgot-password → OTP flow */
  forgotPendingEmail = '';

  constructor(
    private router: Router, 
    private http: HttpClient,
    @Optional() @Inject('REQUEST') private request: any
  ) {
    this.restoreSession();
  }

  private isBrowser(): boolean {
    return typeof window !== 'undefined';
  }

  /**
   * Helper to retrieve cookies in both Client (browser) and Server (Express REQUEST)
   */
  private getCookie(name: string): string | null {
    if (this.isBrowser()) {
      const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]*)'));
      return match ? decodeURIComponent(match[2]) : null;
    } else {
      if (this.request && this.request.headers && this.request.headers.cookie) {
        const cookies = this.request.headers.cookie;
        const match = cookies.match(new RegExp('(^| )' + name + '=([^;]*)'));
        return match ? decodeURIComponent(match[2]) : null;
      }
    }
    return null;
  }

  /**
   * Helper to set cookies (Browser only)
   */
  private setCookie(name: string, value: string, days: number = 7) {
    if (!this.isBrowser()) return;
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = "; expires=" + date.toUTCString();
    document.cookie = name + "=" + encodeURIComponent(value) + expires + "; path=/; SameSite=Lax";
  }

  /**
   * Helper to delete cookies (Browser only)
   */
  private deleteCookie(name: string) {
    if (!this.isBrowser()) return;
    document.cookie = name + "=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT; SameSite=Lax";
  }

  /**
   * Safe check for active session token on browser/server load
   */
  private restoreSession() {
    const token = this.getCookie('token');
    const storedUser = this.getCookie('user');

    if (token && storedUser) {
      try {
        const user = JSON.parse(storedUser);
        this._user$.next(user);

        // Fetch official profile from backend to verify and keep local copy fresh
        this.fetchProfile().subscribe({
          next: (res: any) => {
            if (res && res.user) {
              const freshUser = {
                id: res.user.id,
                email: res.user.email,
                name: res.user.name,
                role: res.user.role
              };
              this.setCookie('user', JSON.stringify(freshUser));
              this._user$.next(freshUser);
            }
          },
          error: (err) => {
            console.warn('Session verification failed. Token expired or invalid.', err);
            this.logout();
          }
        });
      } catch (error) {
        this.logout();
      }
    }
  }

  /**
   * Helper to append auth tokens to outgoing HTTP requests
   */
  getAuthorizationHeader(): HttpHeaders {
    const token = this.getCookie('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token || ''}`
    });
  }

  /** Normal email + password login */
  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/auth/login`, { email, password }).pipe(
      tap(res => {
        if (res && res.token && res.user) {
          this.setCookie('token', res.token);
          this.setCookie('user', JSON.stringify(res.user));
          this._user$.next(res.user);
        }
      })
    );
  }

  /** Google OAuth login */
  googleLogin(idToken: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/auth/google-login`, { idToken }).pipe(
      tap(res => {
        if (res && res.token && res.user) {
          this.setCookie('token', res.token);
          this.setCookie('user', JSON.stringify(res.user));
          this._user$.next(res.user);
        }
      })
    );
  }

  /** Register a new account */
  register(name: string, email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/auth/register`, { name, email, password }).pipe(
      tap(res => {
        if (res && res.token && res.user) {
          this.setCookie('token', res.token);
          this.setCookie('user', JSON.stringify(res.user));
          this._user$.next(res.user);
        }
      })
    );
  }

  /** Called on login form submit — proceeds to OTP step */
  requestOtp(email: string): Observable<any> {
    this.pendingEmail = email;
    return this.http.post<any>(`${this.API_URL}/auth/request-otp`, { email });
  }

  /** Called on OTP verification — sets the current user */
  verifyOtp(code: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/auth/verify-otp`, { email: this.pendingEmail, code }).pipe(
      tap(res => {
        if (res && res.token && res.user) {
          this.setCookie('token', res.token);
          this.setCookie('user', JSON.stringify(res.user));
          this._user$.next(res.user);
          this.pendingEmail = '';
        }
      })
    );
  }

  /** Initiates forgot-password OTP flow */
  requestForgotOtp(email: string): Observable<any> {
    this.forgotPendingEmail = email;
    return this.http.post<any>(`${this.API_URL}/auth/forgot-password`, { email });
  }

  /** Verifies OTP in forgot-password mode (no auto-login) */
  verifyForgotOtp(code: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/auth/verify-otp`, { email: this.forgotPendingEmail, code });
  }

  /** Completes the password reset */
  resetPassword(newPassword: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/auth/reset-password`, { email: this.forgotPendingEmail, newPassword }).pipe(
      tap(() => {
        this.forgotPendingEmail = '';
      })
    );
  }

  /**
   * Fetch current profile from backend
   */
  fetchProfile(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/auth/me`, {
      headers: this.getAuthorizationHeader()
    });
  }

  /**
   * Update profile details
   */
  updateProfile(name: string, phone: string, dob: string): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/auth/profile`, { name, phone, dob }, {
      headers: this.getAuthorizationHeader()
    }).pipe(
      tap(res => {
        if (res && res.user) {
          const freshUser = {
            id: res.user.id,
            email: res.user.email,
            name: res.user.name,
            role: res.user.role
          };
          this.setCookie('user', JSON.stringify(freshUser));
          this._user$.next(freshUser);
        }
      })
    );
  }

  /**
   * Update notification settings
   */
  updateNotifications(notifications: { orderUpdates?: boolean; promotions?: boolean; restocks?: boolean; newsletter?: boolean }): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/auth/notifications`, notifications, {
      headers: this.getAuthorizationHeader()
    });
  }

  /**
   * Change password
   */
  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/auth/change-password`, { currentPassword, newPassword }, {
      headers: this.getAuthorizationHeader()
    });
  }

  logout(): void {
    this.deleteCookie('token');
    this.deleteCookie('user');
    this._user$.next(null);
    this.router.navigate(['/auth/login']);
  }
}
