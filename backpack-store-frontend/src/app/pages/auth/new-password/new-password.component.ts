import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf, NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AuthService } from '../../../shared/services/auth.service';

@Component({
  selector: 'app-new-password',
  standalone: true,
  imports: [FormsModule, NgIf, NgClass, RouterLink],
  template: `
    <div class="min-h-screen bg-brand-cream flex flex-col items-center justify-center px-4 py-12">

      <!-- Logo -->
      <a routerLink="/home" class="font-display text-[26px] text-brand-green tracking-[0.06em] no-underline mb-8">
        PICCOLLO
      </a>

      <!-- Card -->
      <div class="w-full max-w-[440px] bg-white rounded-2xl shadow-[0_4px_32px_rgba(0,0,0,0.07)] px-10 py-10">

        <!-- Icon -->
        <div class="w-12 h-12 rounded-xl bg-brand-tint flex items-center justify-center mb-6">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="1.8" stroke-linecap="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>

        <h1 class="font-display text-[32px] tracking-[0.03em] text-[#111] leading-none mb-2">SET NEW PASSWORD</h1>
        <p class="font-sans text-[14px] text-[#888] mb-8 leading-[1.65]">
          Choose a strong password you haven't used before.
        </p>

        <!-- Error -->
        <div *ngIf="errorMsg"
             class="flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-5">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>
          </svg>
          <span class="font-sans text-[13px] text-red-600">{{ errorMsg }}</span>
        </div>

        <div class="flex flex-col gap-4">

          <!-- New password -->
          <div class="flex flex-col gap-1.5">
            <label class="font-sans text-[13px] font-medium text-[#444]">New password</label>
            <div class="relative">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#aaa" stroke-width="2" stroke-linecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
              <input [type]="showPassword ? 'text' : 'password'"
                     name="password" [(ngModel)]="password"
                     placeholder="Min. 8 characters"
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

            <!-- Strength bar — use ngClass to ADD colour class, not replace all classes -->
            <div *ngIf="password.length > 0" class="flex gap-1 mt-1">
              <div class="flex-1 h-1 rounded-full transition-colors duration-300"
                   [ngClass]="strength >= 1 ? strengthColor : 'bg-brand-border'"></div>
              <div class="flex-1 h-1 rounded-full transition-colors duration-300"
                   [ngClass]="strength >= 2 ? strengthColor : 'bg-brand-border'"></div>
              <div class="flex-1 h-1 rounded-full transition-colors duration-300"
                   [ngClass]="strength >= 3 ? strengthColor : 'bg-brand-border'"></div>
              <div class="flex-1 h-1 rounded-full transition-colors duration-300"
                   [ngClass]="strength >= 4 ? strengthColor : 'bg-brand-border'"></div>
            </div>
            <p *ngIf="password.length > 0"
               class="font-sans text-[11.5px] mt-0.5"
               [ngClass]="strengthTextColor">
              {{ strengthLabel }}
            </p>
          </div>

          <!-- Confirm password -->
          <div class="flex flex-col gap-1.5">
            <label class="font-sans text-[13px] font-medium text-[#444]">Confirm new password</label>
            <div class="relative">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#aaa" stroke-width="2" stroke-linecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
              <input [type]="showConfirm ? 'text' : 'password'"
                     name="confirm" [(ngModel)]="confirm"
                     placeholder="Re-enter your password"
                     class="w-full pl-10 pr-11 py-[12px] bg-brand-cream border border-brand-border rounded-lg font-sans text-[14px] text-[#111] placeholder-[#bbb] outline-none transition-all duration-200 focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/10">
              <button type="button" (click)="showConfirm = !showConfirm"
                      class="absolute right-3.5 top-1/2 -translate-y-1/2 bg-transparent border-0 cursor-pointer p-0.5 text-[#bbb] hover:text-brand-green transition-colors duration-200">
                <svg *ngIf="!showConfirm" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                </svg>
                <svg *ngIf="showConfirm" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              </button>
            </div>

            <!-- Match indicator -->
            <p *ngIf="confirm.length > 0 && password.length > 0"
               class="font-sans text-[11.5px] mt-0.5 flex items-center gap-1"
               [ngClass]="password === confirm ? 'text-[#1c7a45]' : 'text-red-500'">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                <path *ngIf="password === confirm" d="M20 6L9 17l-5-5"/>
                <path *ngIf="password !== confirm" d="M18 6L6 18M6 6l12 12"/>
              </svg>
              {{ password === confirm ? 'Passwords match' : 'Passwords do not match' }}
            </p>
          </div>

          <!-- Submit -->
          <button type="button" (click)="onSubmit()" [disabled]="loading"
                  class="w-full py-[13px] bg-brand-green text-white font-sans text-[14px] font-semibold rounded-lg border-0 cursor-pointer transition-colors duration-200 hover:bg-brand-green-dark disabled:opacity-60 disabled:cursor-not-allowed mt-1">
            <span *ngIf="!loading">Reset Password</span>
            <span *ngIf="loading" class="flex items-center justify-center gap-2">
              <svg class="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke-opacity="0.25"/>
                <path d="M21 12a9 9 0 00-9-9"/>
              </svg>
              Resetting...
            </span>
          </button>

        </div>

      </div>

      <!-- Step indicator -->
      <div class="flex items-center gap-2 mt-6">
        <div class="w-6 h-1.5 rounded-full bg-brand-green"></div>
        <div class="w-6 h-1.5 rounded-full bg-brand-green"></div>
        <div class="w-6 h-1.5 rounded-full bg-brand-green"></div>
      </div>
      <p class="font-sans text-[11.5px] text-[#bbb] mt-2">Step 3 of 3 — New Password</p>

    </div>
  `,
})
export class NewPasswordComponent {
  password = '';
  confirm = '';
  showPassword = false;
  showConfirm = false;
  loading = false;
  errorMsg = '';

  get strength(): number {
    const p = this.password;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  }

  get strengthColor(): string {
    return ['', 'bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-brand-green'][this.strength];
  }

  get strengthTextColor(): string {
    return ['', 'text-red-500', 'text-orange-500', 'text-yellow-600', 'text-[#1c7a45]'][this.strength];
  }

  get strengthLabel(): string {
    return ['', 'Weak', 'Fair', 'Good', 'Strong'][this.strength];
  }

  constructor(private authService: AuthService, private titleService: Title) {
    this.titleService.setTitle('New Password | PICCOLLO');
  }

  onSubmit() {
    this.errorMsg = '';
    if (!this.password || !this.confirm) {
      this.errorMsg = 'Please fill in both fields.'; return;
    }
    if (this.password.length < 8) {
      this.errorMsg = 'Password must be at least 8 characters.'; return;
    }
    if (this.password !== this.confirm) {
      this.errorMsg = 'Passwords do not match.'; return;
    }
    this.loading = true;
    setTimeout(() => {
      this.loading = false;
      this.authService.resetPassword(this.password);
    }, 900);
  }
}
