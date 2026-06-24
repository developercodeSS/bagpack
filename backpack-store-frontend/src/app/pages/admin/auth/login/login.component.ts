import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AuthService } from '../../../../shared/services/auth.service';

// Angular Material Imports
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="min-h-screen bg-brand-cream flex items-center justify-center px-4 py-12 relative overflow-hidden piccollo-admin-theme">
      
      <!-- Premium background visual elements -->
      <div class="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-brand-green/5 blur-3xl"></div>
      <div class="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-brand-gold/5 blur-3xl"></div>
      
      <div class="w-full max-w-[460px] z-10">
        
        <!-- Logo Header -->
        <div class="flex flex-col items-center mb-8">
          <a routerLink="/home" class="font-display text-[32px] text-brand-green tracking-[0.08em] no-underline hover:opacity-80 transition-opacity">
            PICCOLLO
          </a>
          <span class="font-sans text-[11px] font-bold text-brand-gold uppercase tracking-[0.2em] mt-1">
            Administrative Portal
          </span>
        </div>

        <!-- Card wrapper -->
        <mat-card class="p-8 md:p-10 border border-brand-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative">
          
          <!-- Golden decorative top accent line -->
          <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-green via-brand-gold to-brand-green rounded-t-2xl"></div>
          
          <div class="mb-8">
            <h1 class="font-display text-[26px] tracking-[0.03em] text-[#111] leading-none mb-2">PORTAL SIGN IN</h1>
            <p class="font-sans text-[13.5px] text-[#777]">
              Authorized personnel only. Please present your credentials.
            </p>
          </div>

          <!-- Alert / Error message container -->
          <div *ngIf="errorMsg" 
               class="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-3.5 mb-6 transition-all animate-[fadeIn_0.2s_ease-out]">
            <mat-icon class="text-red-500 scale-90 -mt-0.5">warning</mat-icon>
            <div class="flex-1">
              <h4 class="font-sans text-[13px] font-bold text-red-800 m-0">Authentication Failed</h4>
              <p class="font-sans text-[12.5px] text-red-700 m-0 mt-0.5 leading-relaxed">{{ errorMsg }}</p>
            </div>
          </div>

          <!-- Form -->
          <form (ngSubmit)="onSubmit()" #loginForm="ngForm" class="flex flex-col gap-3">
            
            <!-- Email Field -->
            <div class="flex flex-col gap-1">
              <label class="font-sans text-[12.5px] font-semibold text-[#444] tracking-wide">Work Email</label>
              <mat-form-field appearance="outline">
                <mat-label>Email Address</mat-label>
                <input matInput type="email" name="email" [(ngModel)]="email" required placeholder="name@piccollo.com" #emailInput="ngModel">
                <mat-icon matSuffix class="text-[#bbb]">mail_outline</mat-icon>
                <mat-error *ngIf="emailInput.invalid && emailInput.touched">Please enter a valid email.</mat-error>
              </mat-form-field>
            </div>

            <!-- Password Field -->
            <div class="flex flex-col gap-1">
              <div class="flex justify-between items-center mb-0.5">
                <label class="font-sans text-[12.5px] font-semibold text-[#444] tracking-wide">Security Key</label>
              </div>
              <mat-form-field appearance="outline">
                <mat-label>Password</mat-label>
                <input matInput [type]="showPassword ? 'text' : 'password'" name="password" [(ngModel)]="password" required placeholder="••••••••" #passwordInput="ngModel">
                <button type="button" mat-icon-button matSuffix (click)="showPassword = !showPassword" tabindex="-1" class="text-[#bbb] hover:text-brand-green transition-colors">
                  <mat-icon>{{ showPassword ? 'visibility' : 'visibility_off' }}</mat-icon>
                </button>
                <mat-error *ngIf="passwordInput.invalid && passwordInput.touched">Password is required.</mat-error>
              </mat-form-field>
            </div>

            <!-- Remember & Additional Options -->
            <div class="flex items-center justify-between my-2">
              <mat-checkbox name="remember" [(ngModel)]="remember">
                <span class="font-sans text-[13px] text-[#666]">Keep me signed in</span>
              </mat-checkbox>
            </div>

            <!-- Submit Button -->
            <button mat-raised-button color="primary" type="submit" [disabled]="loading || loginForm.invalid" 
                    class="w-full mt-2 relative overflow-hidden transition-all duration-300">
              <span *ngIf="!loading" class="flex items-center justify-center gap-2">
                <mat-icon class="scale-90">lock</mat-icon>
                Authenticate & Enter
              </span>
              <span *ngIf="loading" class="flex items-center justify-center gap-3">
                <mat-spinner diameter="18" strokeWidth="2.5" class="mat-spinner-white"></mat-spinner>
                Verifying Credentials...
              </span>
            </button>

          </form>

        </mat-card>

        <!-- Back to main website -->
        <div class="text-center mt-6">
          <a routerLink="/home" class="font-sans text-[13px] text-brand-green/70 hover:text-brand-green font-medium no-underline hover:underline inline-flex items-center gap-1">
            <mat-icon class="scale-75 -ml-1">keyboard_backspace</mat-icon>
            Return to Storefront
          </a>
        </div>

      </div>
    </div>
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }
    :host ::ng-deep {
      .mat-spinner-white circle {
        stroke: white !important;
      }
    }
  `]
})
export class AdminLoginComponent implements OnInit {
  email = '';
  password = '';
  remember = false;
  showPassword = false;
  loading = false;
  errorMsg = '';

  constructor(
    private authService: AuthService,
    private titleService: Title,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.titleService.setTitle('Admin Sign In | PICCOLLO');
  }

  ngOnInit() {
    // If user is already authenticated as admin, skip login
    this.authService.user$.subscribe(user => {
      if (user && user.role === 'admin') {
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/admin/dashboard';
        this.router.navigateByUrl(returnUrl);
      }
    });
  }

  onSubmit() {
    this.errorMsg = '';
    if (!this.email || !this.password) {
      this.errorMsg = 'Please fill in all fields.';
      return;
    }
    this.loading = true;
    
    this.authService.login(this.email, this.password).subscribe({
      next: (res) => {
        if (res && res.user && res.user.role === 'admin') {
          this.loading = false;
          const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/admin/dashboard';
          this.router.navigateByUrl(returnUrl);
        } else {
          this.loading = false;
          this.errorMsg = 'Access Denied: Administrative privileges required.';
          this.authService.logout();
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.error || 'Invalid email or password. Please try again.';
      }
    });
  }
}
