import { Component, OnDestroy, OnInit, QueryList, ViewChildren, ElementRef, AfterViewInit } from '@angular/core';
import { NgIf, NgFor, NgClass } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AuthService } from '../../../shared/services/auth.service';

@Component({
  selector: 'app-otp',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, RouterLink],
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
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.79 19.79 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
          </svg>
        </div>

        <h1 class="font-display text-[32px] tracking-[0.03em] text-[#111] leading-none mb-2">
          {{ isForgotMode ? 'CHECK YOUR EMAIL' : 'VERIFY OTP' }}
        </h1>
        <p class="font-sans text-[14px] text-[#888] mb-0.5">
          {{ isForgotMode ? 'Enter the 6-digit reset code sent to' : 'We sent a 6-digit code to' }}
        </p>
        <p class="font-sans text-[14px] font-semibold text-[#333] mb-8">{{ maskedEmail }}</p>

        <!-- Error -->
        <div *ngIf="errorMsg"
             class="flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-5">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>
          </svg>
          <span class="font-sans text-[13px] text-red-600">{{ errorMsg }}</span>
        </div>

        <!-- Resend success -->
        <div *ngIf="successMsg"
             class="flex items-center gap-2.5 bg-[#eaf7ef] border border-[#a3d9b8] rounded-lg px-4 py-3 mb-5">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1c7a45" stroke-width="2" stroke-linecap="round">
            <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>
          </svg>
          <span class="font-sans text-[13px] text-[#1c7a45]">{{ successMsg }}</span>
        </div>

        <!-- OTP inputs — grid keeps all 6 boxes inside the card -->
        <div class="grid grid-cols-6 gap-2 mb-7">
          <input *ngFor="let d of digits; let i = index"
                 #digitInput
                 type="text"
                 inputmode="numeric"
                 maxlength="1"
                 autocomplete="one-time-code"
                 (input)="onInput($event, i)"
                 (keydown)="onKeydown($event, i)"
                 (paste)="onPaste($event)"
                 [ngClass]="{
                   'border-brand-green bg-white': digits[i] !== '',
                   'border-brand-border bg-brand-cream': digits[i] === ''
                 }"
                 class="w-full h-[52px] text-center font-sans text-[20px] font-bold text-[#111] border-2 rounded-xl outline-none transition-all duration-200 focus:border-brand-green focus:bg-white focus:shadow-[0_0_0_3px_rgba(28,56,41,0.08)] caret-brand-green">
        </div>

        <!-- Verify button -->
        <button type="button" (click)="onVerify()" [disabled]="loading || filledCount < 6"
                class="w-full py-[13px] bg-brand-green text-white font-sans text-[14px] font-semibold rounded-lg border-0 cursor-pointer transition-colors duration-200 hover:bg-brand-green-dark disabled:opacity-60 disabled:cursor-not-allowed mb-5">
          <span *ngIf="!loading">{{ isForgotMode ? 'Verify Code' : 'Verify & Sign In' }}</span>
          <span *ngIf="loading" class="flex items-center justify-center gap-2">
            <svg class="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke-opacity="0.25"/>
              <path d="M21 12a9 9 0 00-9-9"/>
            </svg>
            Verifying...
          </span>
        </button>

        <!-- Resend -->
        <div class="text-center">
          <p class="font-sans text-[13px] text-[#999] mb-1">Didn't receive the code?</p>
          <button *ngIf="resendCountdown > 0" type="button" disabled
                  class="font-sans text-[13.5px] text-[#bbb] bg-transparent border-0 cursor-not-allowed">
            Resend in {{ resendCountdown }}s
          </button>
          <button *ngIf="resendCountdown === 0" type="button" (click)="onResend()"
                  class="font-sans text-[13.5px] font-semibold text-brand-green bg-transparent border-0 cursor-pointer transition-opacity duration-200 hover:opacity-70">
            Resend OTP
          </button>
        </div>

        <div class="flex items-center gap-3 mt-7">
          <div class="flex-1 h-px bg-brand-border"></div>
          <button type="button" (click)="goBack()"
                  class="font-sans text-[12.5px] text-[#888] bg-transparent border-0 cursor-pointer hover:text-brand-green transition-colors duration-200 p-0">
            {{ isForgotMode ? 'Change email' : 'Back to Login' }}
          </button>
          <div class="flex-1 h-px bg-brand-border"></div>
        </div>

      </div>

      <!-- Step indicator -->
      <div class="flex items-center gap-2 mt-6">
        <div class="w-6 h-1.5 rounded-full bg-brand-green"></div>
        <div class="w-6 h-1.5 rounded-full bg-brand-green"></div>
        <div class="w-6 h-1.5 rounded-full"
             [ngClass]="isForgotMode ? 'bg-brand-border' : 'bg-brand-green'"></div>
      </div>
      <p class="font-sans text-[11.5px] text-[#bbb] mt-2">
        {{ isForgotMode ? 'Step 2 of 3 — Verify Code' : 'Step 2 of 2 — Verification' }}
      </p>

    </div>
  `,
})
export class OtpComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChildren('digitInput') digitInputs!: QueryList<ElementRef<HTMLInputElement>>;

  digits: string[] = ['', '', '', '', '', ''];
  filledCount = 0;          // updated explicitly — avoids CD issues with array mutation
  loading = false;
  errorMsg = '';
  successMsg = '';
  resendCountdown = 30;
  isForgotMode = false;

  private countdownRef: ReturnType<typeof setInterval> | null = null;

  get otpValue(): string { return this.digits.join(''); }

  get maskedEmail(): string {
    const email = this.isForgotMode
      ? this.authService.forgotPendingEmail
      : this.authService.pendingEmail || 'your email';
    const [local, domain] = email.split('@');
    if (!domain) return email;
    return `${local.slice(0, 2)}****${local.slice(-1)}@${domain}`;
  }

  constructor(
    private authService: AuthService,
    private titleService: Title,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.isForgotMode = params['mode'] === 'forgot';
      this.titleService.setTitle(
        this.isForgotMode ? 'Verify Code | PICCOLLO' : 'Verify OTP | PICCOLLO'
      );
    });
    this.startCountdown();
  }

  ngAfterViewInit() {
    // Focus first box on load
    setTimeout(() => this.digitInputs.first?.nativeElement.focus(), 100);
  }

  ngOnDestroy() {
    if (this.countdownRef) clearInterval(this.countdownRef);
  }

  private startCountdown() {
    this.resendCountdown = 30;
    if (this.countdownRef) clearInterval(this.countdownRef);
    this.countdownRef = setInterval(() => {
      if (this.resendCountdown > 0) this.resendCountdown--;
      else clearInterval(this.countdownRef!);
    }, 1000);
  }

  /** Wipe both the model array and the DOM input values */
  private resetInputs() {
    this.digits = ['', '', '', '', '', ''];
    this.filledCount = 0;
    this.digitInputs?.toArray().forEach(r => { r.nativeElement.value = ''; });
  }

  private syncFilledCount() {
    this.filledCount = this.digits.filter(d => d !== '').length;
  }

  onInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    const val = input.value.replace(/\D/g, '').slice(-1);
    input.value = val;
    this.digits[index] = val;
    this.syncFilledCount();
    if (val && index < 5) {
      this.digitInputs.toArray()[index + 1]?.nativeElement.focus();
    }
  }

  onKeydown(event: KeyboardEvent, index: number) {
    if (event.key === 'Backspace') {
      if (this.digits[index]) {
        this.digits[index] = '';
        (event.target as HTMLInputElement).value = '';
      } else if (index > 0) {
        const prev = this.digitInputs.toArray()[index - 1].nativeElement;
        this.digits[index - 1] = '';
        prev.value = '';
        prev.focus();
      }
      this.syncFilledCount();
      event.preventDefault();
    } else if (event.key === 'ArrowLeft' && index > 0) {
      this.digitInputs.toArray()[index - 1]?.nativeElement.focus();
    } else if (event.key === 'ArrowRight' && index < 5) {
      this.digitInputs.toArray()[index + 1]?.nativeElement.focus();
    }
  }

  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const nums = (event.clipboardData?.getData('text') ?? '')
      .replace(/\D/g, '').slice(0, 6).split('');
    const inputs = this.digitInputs.toArray();
    nums.forEach((n, i) => {
      if (i < 6) {
        this.digits[i] = n;
        inputs[i].nativeElement.value = n;
      }
    });
    this.syncFilledCount();
    inputs[Math.min(nums.length, 5)]?.nativeElement.focus();
  }

  onVerify() {
    this.errorMsg = '';
    this.successMsg = '';
    if (this.filledCount < 6) { this.errorMsg = 'Please enter all 6 digits.'; return; }
    this.loading = true;
    setTimeout(() => {
      this.loading = false;
      if (this.isForgotMode) {
        if (this.authService.verifyForgotOtp(this.otpValue)) {
          this.router.navigate(['/auth/new-password']);
        } else {
          this.errorMsg = 'Invalid code. Please try again.';
          this.resetInputs();
          setTimeout(() => this.digitInputs.first?.nativeElement.focus(), 50);
        }
      } else {
        if (!this.authService.verifyOtp(this.otpValue)) {
          this.errorMsg = 'Invalid OTP. Please try again.';
          this.resetInputs();
          setTimeout(() => this.digitInputs.first?.nativeElement.focus(), 50);
        }
      }
    }, 1000);
  }

  onResend() {
    this.errorMsg = '';
    this.successMsg = 'A new code has been sent to your email.';
    this.resetInputs();
    this.startCountdown();
    setTimeout(() => this.digitInputs.first?.nativeElement.focus(), 50);
  }

  goBack() {
    this.router.navigate([this.isForgotMode ? '/auth/forgot' : '/auth/login']);
  }
}
