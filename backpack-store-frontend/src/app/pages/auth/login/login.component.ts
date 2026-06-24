import { Component, OnInit, AfterViewInit, NgZone } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AuthService } from '../../../shared/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, NgIf, RouterLink],
  template: `
    <div class="min-h-screen bg-brand-cream flex flex-col items-center justify-center px-4 py-12">

      <!-- Logo -->
      <a routerLink="/home" class="font-display text-[26px] text-brand-green tracking-[0.06em] no-underline mb-8">
        PICCOLLO
      </a>

      <!-- Card -->
      <div class="w-full max-w-[440px] bg-white rounded-2xl shadow-[0_4px_32px_rgba(0,0,0,0.07)] px-10 py-10">

        <h1 class="font-display text-[32px] tracking-[0.03em] text-[#111] leading-none mb-1">WELCOME BACK</h1>
        <p class="font-sans text-[14px] text-[#888] mb-8">
          New here?
          <a routerLink="/auth/register" class="text-brand-green font-semibold no-underline hover:underline">Create an account</a>
        </p>

        <!-- Reset success -->
        <div *ngIf="resetSuccess"
             class="flex items-center gap-2.5 bg-[#eaf7ef] border border-[#a3d9b8] rounded-lg px-4 py-3 mb-6">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1c7a45" stroke-width="2" stroke-linecap="round">
            <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>
          </svg>
          <span class="font-sans text-[13px] text-[#1c7a45]">Password reset successfully. Please sign in.</span>
        </div>

        <!-- Error -->
        <div *ngIf="errorMsg"
             class="flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-6">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>
          </svg>
          <span class="font-sans text-[13px] text-red-600">{{ errorMsg }}</span>
        </div>

        <form (ngSubmit)="onSubmit()" #f="ngForm" class="flex flex-col gap-4">

          <!-- Email -->
          <div class="flex flex-col gap-1.5">
            <label class="font-sans text-[13px] font-medium text-[#444]">Email address</label>
            <div class="relative">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#aaa" stroke-width="2" stroke-linecap="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              <input type="email" name="email" [(ngModel)]="email" required
                     placeholder="you@example.com"
                     class="w-full pl-10 pr-4 py-[12px] bg-brand-cream border border-brand-border rounded-lg font-sans text-[14px] text-[#111] placeholder-[#bbb] outline-none transition-all duration-200 focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/10">
            </div>
          </div>

          <!-- Password -->
          <div class="flex flex-col gap-1.5">
            <div class="flex justify-between items-center">
              <label class="font-sans text-[13px] font-medium text-[#444]">Password</label>
              <a routerLink="/auth/forgot" class="font-sans text-[12.5px] text-brand-green no-underline hover:underline">Forgot password?</a>
            </div>
            <div class="relative">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#aaa" stroke-width="2" stroke-linecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
              <input [type]="showPassword ? 'text' : 'password'" name="password" [(ngModel)]="password" required
                     placeholder="••••••••"
                     class="w-full pl-10 pr-11 py-[12px] bg-brand-cream border border-brand-border rounded-lg font-sans text-[14px] text-[#111] placeholder-[#bbb] outline-none transition-all duration-200 focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/10">
              <button type="button" (click)="showPassword = !showPassword"
                      class="absolute right-3.5 top-1/2 -translate-y-1/2 bg-transparent border-0 cursor-pointer p-0.5 text-[#bbb] hover:text-brand-green transition-colors duration-200">
                <svg *ngIf="!showPassword" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                </svg>
                <svg *ngIf="showPassword" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- Remember me -->
          <label class="flex items-center gap-2.5 cursor-pointer select-none">
            <input type="checkbox" name="remember" [(ngModel)]="remember"
                   class="w-4 h-4 rounded border-brand-border accent-brand-green cursor-pointer">
            <span class="font-sans text-[13px] text-[#666]">Remember me for 30 days</span>
          </label>

          <!-- Submit -->
          <button type="submit" [disabled]="loading"
                  class="w-full py-[13px] bg-brand-green text-white font-sans text-[14px] font-semibold rounded-lg border-0 cursor-pointer transition-colors duration-200 hover:bg-brand-green-dark disabled:opacity-60 disabled:cursor-not-allowed mt-1">
            <span *ngIf="!loading">Sign In</span>
            <span *ngIf="loading" class="flex items-center justify-center gap-2">
              <svg class="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke-opacity="0.25"/>
                <path d="M21 12a9 9 0 00-9-9"/>
              </svg>
              Signing in...
            </span>
          </button>

        </form>

        <!-- Divider -->
        <div class="flex items-center gap-3 my-6">
          <div class="flex-1 h-px bg-brand-border"></div>
          <span class="font-sans text-[12px] text-[#bbb] px-1">or continue with</span>
          <div class="flex-1 h-px bg-brand-border"></div>
        </div>

        <!-- Social button container -->
        <div class="flex flex-col gap-3">
          <div id="googleBtn" class="w-full flex justify-center min-h-[44px]"></div>
        </div>

        <p class="font-sans text-[12px] text-[#bbb] text-center mt-7 leading-[1.6]">
          By continuing you agree to our
          <a href="#" class="text-[#888] no-underline hover:underline">Terms of Service</a>
          and
          <a href="#" class="text-[#888] no-underline hover:underline">Privacy Policy</a>
        </p>

      </div>
    </div>
  `,
})
export class LoginComponent implements OnInit, AfterViewInit {
  email = '';
  password = '';
  remember = false;
  showPassword = false;
  loading = false;
  errorMsg = '';
  resetSuccess = false;

  constructor(
    private authService: AuthService,
    private titleService: Title,
    private route: ActivatedRoute,
    private router: Router,
    private ngZone: NgZone
  ) {
    this.titleService.setTitle('Login | PICCOLLO');
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.resetSuccess = params['reset'] === 'success';
    });
  }

  ngAfterViewInit() {
    if (typeof window !== 'undefined') {
      const initGoogle = () => {
        const google = (window as any).google;
        if (google && google.accounts) {
          google.accounts.id.initialize({
            client_id: this.authService.GOOGLE_CLIENT_ID,
            callback: (response: any) => {
              this.ngZone.run(() => {
                this.handleGoogleLogin(response.credential);
              });
            }
          });
          google.accounts.id.renderButton(
            document.getElementById('googleBtn'),
            { theme: 'outline', size: 'large', width: 360, shape: 'rectangular' }
          );
        } else {
          setTimeout(initGoogle, 100);
        }
      };
      initGoogle();
    }
  }

  handleGoogleLogin(credential: string) {
    this.loading = true;
    this.errorMsg = '';
    this.authService.googleLogin(credential).subscribe({
      next: (res) => {
        this.loading = false;
        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.error || 'Google sign-in failed. Please try again.';
      }
    });
  }

  onSubmit() {
    this.errorMsg = '';
    this.resetSuccess = false;
    if (!this.email || !this.password) {
      this.errorMsg = 'Please fill in all fields.';
      return;
    }
    this.loading = true;
    this.authService.login(this.email, this.password).subscribe({
      next: (res) => {
        this.loading = false;
        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.error || 'Invalid email or password. Please try again.';
      }
    });
  }
}
