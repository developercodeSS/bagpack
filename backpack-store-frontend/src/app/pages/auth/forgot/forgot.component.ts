import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AuthService } from '../../../shared/services/auth.service';

@Component({
  selector: 'app-forgot',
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

        <!-- Icon -->
        <div class="w-12 h-12 rounded-xl bg-brand-tint flex items-center justify-center mb-6">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="1.8" stroke-linecap="round">
            <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
          </svg>
        </div>

        <h1 class="font-display text-[32px] tracking-[0.03em] text-[#111] leading-none mb-2">FORGOT PASSWORD?</h1>
        <p class="font-sans text-[14px] text-[#888] mb-8 leading-[1.65]">
          No worries — enter your registered email and we'll send you a 6-digit reset code.
        </p>

        <!-- Error -->
        <div *ngIf="errorMsg"
             class="flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-5">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>
          </svg>
          <span class="font-sans text-[13px] text-red-600">{{ errorMsg }}</span>
        </div>

        <form (ngSubmit)="onSubmit()" #f="ngForm" class="flex flex-col gap-4">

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

          <button type="submit" [disabled]="loading"
                  class="w-full py-[13px] bg-brand-green text-white font-sans text-[14px] font-semibold rounded-lg border-0 cursor-pointer transition-colors duration-200 hover:bg-brand-green-dark disabled:opacity-60 disabled:cursor-not-allowed mt-1">
            <span *ngIf="!loading">Send Reset Code</span>
            <span *ngIf="loading" class="flex items-center justify-center gap-2">
              <svg class="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke-opacity="0.25"/>
                <path d="M21 12a9 9 0 00-9-9"/>
              </svg>
              Sending code...
            </span>
          </button>

        </form>

        <div class="flex items-center gap-3 my-6">
          <div class="flex-1 h-px bg-brand-border"></div>
          <span class="font-sans text-[12px] text-[#ccc]">or</span>
          <div class="flex-1 h-px bg-brand-border"></div>
        </div>

        <a routerLink="/auth/login"
           class="flex items-center justify-center gap-2 w-full py-[12px] bg-brand-cream border border-brand-border rounded-lg font-sans text-[14px] text-[#555] no-underline transition-all duration-200 hover:border-[#aaa] hover:text-[#333]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M19 12H5M5 12l7-7M5 12l7 7"/>
          </svg>
          Back to Login
        </a>

      </div>

      <!-- Step indicator -->
      <div class="flex items-center gap-2 mt-6">
        <div class="w-6 h-1.5 rounded-full bg-brand-green"></div>
        <div class="w-6 h-1.5 rounded-full bg-brand-border"></div>
        <div class="w-6 h-1.5 rounded-full bg-brand-border"></div>
      </div>
      <p class="font-sans text-[11.5px] text-[#bbb] mt-2">Step 1 of 3 — Enter Email</p>

    </div>
  `,
})
export class ForgotComponent {
  email = '';
  loading = false;
  errorMsg = '';

  constructor(private authService: AuthService, private titleService: Title) {
    this.titleService.setTitle('Forgot Password | PICCOLLO');
  }

  onSubmit() {
    this.errorMsg = '';
    if (!this.email) { this.errorMsg = 'Please enter your email address.'; return; }
    this.loading = true;
    setTimeout(() => {
      this.loading = false;
      this.authService.requestForgotOtp(this.email);
    }, 900);
  }
}
