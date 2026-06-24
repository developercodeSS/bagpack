import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../shared/services/auth.service';

type ProfileTab = 'personal' | 'notifications' | 'security';

@Component({
  selector: 'app-admin-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-8 animate-[fadeIn_0.35s_ease-out]">
      
      <!-- Premium Admin Profile Header Banner -->
      <div class="bg-brand-green text-white p-8 rounded-2xl relative overflow-hidden border border-brand-green-dark shadow-sm">
        <div class="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-brand-gold/10 blur-xl"></div>
        <div class="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-white/5 blur-xl"></div>
        
        <div class="relative z-10 flex flex-col md:flex-row items-center gap-6 justify-between">
          <div class="flex flex-col md:flex-row items-center gap-5 text-center md:text-left">
            <!-- Avatar with initials -->
            <div class="w-20 h-20 rounded-full bg-brand-gold text-brand-green font-display text-[32px] font-bold flex items-center justify-center border-4 border-white/10 shrink-0 shadow-md">
              {{ initials }}
            </div>
            <div>
              <span class="text-brand-gold font-bold text-[11px] uppercase tracking-[0.2em]">Management Hub Profile</span>
              <h1 class="font-display text-[30px] tracking-wide mt-1 mb-1">{{ profile.name || 'ADMINISTRATOR' }}</h1>
              <p class="font-sans text-[13.5px] text-white/70 flex items-center gap-1.5 justify-center md:justify-start">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                {{ profile.email }}
              </p>
            </div>
          </div>
          <div class="flex gap-2.5">
            <span class="text-[12.5px] text-brand-gold bg-white/10 border border-brand-gold/30 px-4 py-1.5 rounded-full font-medium uppercase tracking-wider">
              Role: Admin
            </span>
          </div>
        </div>
      </div>

      <!-- Main Layout with Sidebar and Form Area -->
      <div class="flex flex-col lg:flex-row gap-8 items-start">
        
        <!-- Sidebar Navigation Tabs -->
        <aside class="w-full lg:w-64 shrink-0 bg-white border border-brand-border/60 rounded-xl p-3.5 shadow-sm space-y-1">
          <p class="text-[10px] font-bold tracking-[0.2em] uppercase text-[#aaa] px-3.5 py-2">Profile Settings</p>
          
          <button (click)="setTab('personal')"
                  class="flex items-center gap-3 w-full px-3.5 py-3 rounded-lg text-[13.5px] font-medium transition-all duration-200 text-left border-0 cursor-pointer"
                  [ngClass]="activeTab === 'personal' ? 'bg-brand-tint text-brand-green font-semibold' : 'text-[#555] hover:bg-brand-cream/50 hover:text-black bg-transparent'">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
            Personal Info
          </button>
          
          <button (click)="setTab('notifications')"
                  class="flex items-center gap-3 w-full px-3.5 py-3 rounded-lg text-[13.5px] font-medium transition-all duration-200 text-left border-0 cursor-pointer"
                  [ngClass]="activeTab === 'notifications' ? 'bg-brand-tint text-brand-green font-semibold' : 'text-[#555] hover:bg-brand-cream/50 hover:text-black bg-transparent'">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            Notifications
          </button>
          
          <button (click)="setTab('security')"
                  class="flex items-center gap-3 w-full px-3.5 py-3 rounded-lg text-[13.5px] font-medium transition-all duration-200 text-left border-0 cursor-pointer"
                  [ngClass]="activeTab === 'security' ? 'bg-brand-tint text-brand-green font-semibold' : 'text-[#555] hover:bg-brand-cream/50 hover:text-black bg-transparent'">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            Change Password
          </button>
        </aside>

        <!-- Right Side Settings Area -->
        <main class="flex-1 w-full bg-white border border-brand-border/60 rounded-xl p-6 md:p-8 shadow-sm">
          
          <!-- Loading state overlay -->
          <div *ngIf="loading" class="flex flex-col items-center justify-center py-20 space-y-4 animate-pulse">
            <div class="w-10 h-10 border-4 border-brand-green/30 border-t-brand-green rounded-full animate-spin"></div>
            <p class="text-brand-green font-medium text-[13px] tracking-wide">Loading settings...</p>
          </div>

          <!-- Alert Notifications (Toast Banners) -->
          <div *ngIf="alertMessage" class="mb-6 p-4 rounded-xl flex items-start gap-3 animate-[slideIn_0.25s_ease-out]"
               [ngClass]="alertType === 'success' ? 'bg-[#edf7ed] border border-[#c3e6cb] text-[#1e4620]' : 'bg-[#fdf0f0] border border-[#f5c6cb] text-[#721c24]'">
            <svg class="shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line *ngIf="alertType !== 'success'" x1="12" y1="8" x2="12" y2="12"/>
              <line *ngIf="alertType !== 'success'" x1="12" y1="16" x2="12.01" y2="16"/>
              <polyline *ngIf="alertType === 'success'" points="20 6 9 17 4 12"/>
            </svg>
            <div class="flex-1">
              <p class="text-[13px] font-semibold">{{ alertType === 'success' ? 'Success' : 'Attention Needed' }}</p>
              <p class="text-[12.5px] mt-0.5 opacity-90">{{ alertMessage }}</p>
            </div>
            <button (click)="alertMessage = ''" class="text-current opacity-60 hover:opacity-100 p-0.5 transition-opacity bg-transparent border-0 cursor-pointer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div *ngIf="!loading">
            <!-- ─── 1. PERSONAL INFO TAB ─── -->
            <div *ngIf="activeTab === 'personal'" class="space-y-6">
              <div>
                <h2 class="font-display text-[22px] tracking-[0.04em] text-[#111] font-bold">Personal Info</h2>
                <p class="font-sans text-[12.5px] text-[#777] mt-1">Keep your credentials up to date. These details are used across the Management Hub.</p>
              </div>

              <hr class="border-brand-border/60">

              <form (submit)="savePersonalInfo($event)" class="space-y-6 max-w-xl">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div class="md:col-span-2">
                    <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#777] mb-2">Email Address (Read-only)</label>
                    <div class="relative">
                      <input type="email" [value]="profile.email" readonly
                             class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-[#f9f9f9] text-[#777] cursor-not-allowed focus:outline-none">
                      <span class="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] uppercase font-bold tracking-wider bg-brand-border/40 text-[#666] px-2 py-0.5 rounded">
                        Secure
                      </span>
                    </div>
                  </div>

                  <div>
                    <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#777] mb-2">Display Name</label>
                    <input type="text" [(ngModel)]="profile.name" name="name" required
                           class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream/30 focus:bg-white focus:outline-none focus:border-brand-green transition-all duration-200">
                  </div>

                  <div>
                    <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#777] mb-2">Phone Number</label>
                    <input type="text" [(ngModel)]="profile.phone" name="phone" placeholder="+1 (555) 000-0000"
                           class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream/30 focus:bg-white focus:outline-none focus:border-brand-green transition-all duration-200">
                  </div>

                  <div class="md:col-span-2">
                    <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#777] mb-2">Date of Birth</label>
                    <input type="date" [(ngModel)]="profile.dob" name="dob"
                           class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream/30 focus:bg-white focus:outline-none focus:border-brand-green transition-all duration-200">
                  </div>
                </div>

                <div class="pt-4 flex gap-3">
                  <button type="submit" [disabled]="saving"
                          class="bg-brand-green text-white px-6 py-2.5 rounded-lg font-sans text-[13.5px] font-semibold hover:bg-brand-green-dark transition-all duration-200 disabled:opacity-50 cursor-pointer border-0 shadow-sm hover:shadow">
                    {{ saving ? 'Saving Changes...' : 'Save Profile' }}
                  </button>
                  <button type="button" (click)="resetPersonalInfo()" [disabled]="saving"
                          class="border border-brand-border text-[#666] px-6 py-2.5 rounded-lg font-sans text-[13.5px] hover:bg-brand-cream-dark transition-all duration-200 disabled:opacity-50 cursor-pointer bg-white">
                    Reset
                  </button>
                </div>
              </form>
            </div>

            <!-- ─── 2. NOTIFICATIONS TAB ─── -->
            <div *ngIf="activeTab === 'notifications'" class="space-y-6">
              <div>
                <h2 class="font-display text-[22px] tracking-[0.04em] text-[#111] font-bold">Notifications</h2>
                <p class="font-sans text-[12.5px] text-[#777] mt-1">Configure your email and console dispatch preferences for administrative updates.</p>
              </div>

              <hr class="border-brand-border/60">

              <div class="space-y-1.5 divide-y divide-brand-border/40">
                
                <!-- Toggle Item 1 -->
                <div class="flex items-center justify-between py-4 gap-4">
                  <div class="flex-1 min-w-0">
                    <p class="font-sans text-[14px] font-semibold text-[#111] leading-tight">Order Activity Alerts</p>
                    <p class="font-sans text-[12.5px] text-[#777] mt-0.5">Receive immediate notifications when members checkout backpacks.</p>
                  </div>
                  <button (click)="toggleNotification('orderUpdates')"
                          class="relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none shrink-0 border-0 cursor-pointer"
                          [ngClass]="notifications.orderUpdates ? 'bg-brand-green' : 'bg-[#e0e0e0]'">
                    <span class="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300"
                          [ngClass]="notifications.orderUpdates ? 'translate-x-5' : 'translate-x-0'"></span>
                  </button>
                </div>

                <!-- Toggle Item 2 -->
                <div class="flex items-center justify-between py-4 gap-4">
                  <div class="flex-1 min-w-0">
                    <p class="font-sans text-[14px] font-semibold text-[#111] leading-tight">Inventory Restock Alerts</p>
                    <p class="font-sans text-[12.5px] text-[#777] mt-0.5">Alert me automatically when highly demanded items are restocked.</p>
                  </div>
                  <button (click)="toggleNotification('restocks')"
                          class="relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none shrink-0 border-0 cursor-pointer"
                          [ngClass]="notifications.restocks ? 'bg-brand-green' : 'bg-[#e0e0e0]'">
                    <span class="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300"
                          [ngClass]="notifications.restocks ? 'translate-x-5' : 'translate-x-0'"></span>
                  </button>
                </div>

                <!-- Toggle Item 3 -->
                <div class="flex items-center justify-between py-4 gap-4">
                  <div class="flex-1 min-w-0">
                    <p class="font-sans text-[14px] font-semibold text-[#111] leading-tight">Promotional Campaigns</p>
                    <p class="font-sans text-[12.5px] text-[#777] mt-0.5">Receive notices about custom discount periods and seasonal collections.</p>
                  </div>
                  <button (click)="toggleNotification('promotions')"
                          class="relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none shrink-0 border-0 cursor-pointer"
                          [ngClass]="notifications.promotions ? 'bg-brand-green' : 'bg-[#e0e0e0]'">
                    <span class="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300"
                          [ngClass]="notifications.promotions ? 'translate-x-5' : 'translate-x-0'"></span>
                  </button>
                </div>

                <!-- Toggle Item 4 -->
                <div class="flex items-center justify-between py-4 gap-4">
                  <div class="flex-1 min-w-0">
                    <p class="font-sans text-[14px] font-semibold text-[#111] leading-tight">Weekly Digest & Newsletter</p>
                    <p class="font-sans text-[12.5px] text-[#777] mt-0.5">Get a curated email summarizing sales figures, blog engagements, and catalog growth.</p>
                  </div>
                  <button (click)="toggleNotification('newsletter')"
                          class="relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none shrink-0 border-0 cursor-pointer"
                          [ngClass]="notifications.newsletter ? 'bg-brand-green' : 'bg-[#e0e0e0]'">
                    <span class="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300"
                          [ngClass]="notifications.newsletter ? 'translate-x-5' : 'translate-x-0'"></span>
                  </button>
                </div>
              </div>

              <div class="pt-6 flex justify-end">
                <button (click)="saveNotifications()" [disabled]="saving"
                        class="bg-brand-green text-white px-6 py-2.5 rounded-lg font-sans text-[13.5px] font-semibold hover:bg-brand-green-dark transition-all duration-200 disabled:opacity-50 cursor-pointer border-0 shadow-sm">
                  {{ saving ? 'Saving Preferences...' : 'Save Preferences' }}
                </button>
              </div>
            </div>

            <!-- ─── 3. SECURITY (CHANGE PASSWORD) TAB ─── -->
            <div *ngIf="activeTab === 'security'" class="space-y-6">
              <div>
                <h2 class="font-display text-[22px] tracking-[0.04em] text-[#111] font-bold">Change Password</h2>
                <p class="font-sans text-[12.5px] text-[#777] mt-1">Keep your administrative workspace secure. We recommend using a unique password that is updated regularly.</p>
              </div>

              <hr class="border-brand-border/60">

              <form (submit)="savePassword($event)" class="space-y-6 max-w-lg">
                <div class="space-y-4.5">
                  <div>
                    <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#777] mb-2">Current Password</label>
                    <input type="password" [(ngModel)]="passwordForm.currentPassword" name="currentPassword" required placeholder="••••••••"
                           class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream/30 focus:bg-white focus:outline-none focus:border-brand-green transition-all duration-200">
                  </div>

                  <div>
                    <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#777] mb-2">New Password</label>
                    <input type="password" [(ngModel)]="passwordForm.newPassword" name="newPassword" required placeholder="••••••••"
                           class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream/30 focus:bg-white focus:outline-none focus:border-brand-green transition-all duration-200">
                  </div>

                  <div>
                    <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#777] mb-2">Confirm New Password</label>
                    <input type="password" [(ngModel)]="passwordForm.confirmPassword" name="confirmPassword" required placeholder="••••••••"
                           class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream/30 focus:bg-white focus:outline-none focus:border-brand-green transition-all duration-200">
                  </div>
                </div>

                <div class="pt-4 flex gap-3">
                  <button type="submit" [disabled]="saving"
                          class="bg-brand-green text-white px-6 py-2.5 rounded-lg font-sans text-[13.5px] font-semibold hover:bg-brand-green-dark transition-all duration-200 disabled:opacity-50 cursor-pointer border-0 shadow-sm">
                    {{ saving ? 'Updating Password...' : 'Update Password' }}
                  </button>
                  <button type="button" (click)="resetPasswordForm()" [disabled]="saving"
                          class="border border-brand-border text-[#666] px-6 py-2.5 rounded-lg font-sans text-[13.5px] hover:bg-brand-cream-dark transition-all duration-200 disabled:opacity-50 cursor-pointer bg-white">
                    Clear
                  </button>
                </div>
              </form>
            </div>
          </div>

        </main>
      </div>

    </div>
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes slideIn {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class AdminProfileComponent implements OnInit {
  activeTab: ProfileTab = 'personal';
  loading = true;
  saving = false;

  // Alert system
  alertMessage = '';
  alertType: 'success' | 'error' = 'success';

  // Personal Info Form State
  profile = {
    name: '',
    email: '',
    phone: '',
    dob: ''
  };

  // Keep a copy to reset
  originalProfile = {
    name: '',
    email: '',
    phone: '',
    dob: ''
  };

  // Notification Toggles
  notifications = {
    orderUpdates: true,
    promotions: false,
    restocks: true,
    newsletter: false
  };

  // Password Update Form State
  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.fetchAdminProfile();
    }
  }

  get initials(): string {
    const name = this.profile.name || 'Admin';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  setTab(tab: ProfileTab): void {
    this.activeTab = tab;
    this.clearAlert();
  }

  clearAlert(): void {
    this.alertMessage = '';
  }

  showAlert(message: string, type: 'success' | 'error' = 'success'): void {
    this.alertMessage = message;
    this.alertType = type;
    
    // Auto-dismiss success messages after 5 seconds
    if (type === 'success') {
      setTimeout(() => {
        if (this.alertMessage === message) {
          this.clearAlert();
        }
      }, 5000);
    }
  }

  fetchAdminProfile(): void {
    this.loading = true;
    this.authService.fetchProfile().subscribe({
      next: (res: any) => {
        if (res && res.user) {
          const user = res.user;
          this.profile = {
            name: user.name || '',
            email: user.email || '',
            phone: user.phone || '',
            dob: user.dob || ''
          };
          this.originalProfile = { ...this.profile };

          // Map notification preferences
          this.notifications = {
            orderUpdates: user.orderUpdates !== undefined ? user.orderUpdates : true,
            promotions: user.promotions !== undefined ? user.promotions : false,
            restocks: user.restocks !== undefined ? user.restocks : true,
            newsletter: user.newsletter !== undefined ? user.newsletter : false
          };
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching admin profile', err);
        this.showAlert('Failed to load profile details. Please try again.', 'error');
        this.loading = false;
      }
    });
  }

  // Personal Info Methods
  savePersonalInfo(event: Event): void {
    event.preventDefault();
    if (!this.profile.name.trim()) {
      this.showAlert('Name is required.', 'error');
      return;
    }

    this.saving = true;
    this.clearAlert();

    this.authService.updateProfile(this.profile.name, this.profile.phone, this.profile.dob).subscribe({
      next: (res: any) => {
        this.showAlert('Personal information updated successfully.');
        this.originalProfile = { ...this.profile };
        this.saving = false;
      },
      error: (err) => {
        console.error('Error saving profile info', err);
        const errMsg = err.error?.error || 'Failed to update profile. Please try again.';
        this.showAlert(errMsg, 'error');
        this.saving = false;
      }
    });
  }

  resetPersonalInfo(): void {
    this.profile = { ...this.originalProfile };
    this.clearAlert();
  }

  // Notifications Methods
  toggleNotification(key: keyof typeof this.notifications): void {
    this.notifications[key] = !this.notifications[key];
  }

  saveNotifications(): void {
    this.saving = true;
    this.clearAlert();

    this.authService.updateNotifications(this.notifications).subscribe({
      next: (res: any) => {
        this.showAlert('Notification preferences saved successfully.');
        this.saving = false;
      },
      error: (err) => {
        console.error('Error saving notifications', err);
        const errMsg = err.error?.error || 'Failed to save notifications. Please try again.';
        this.showAlert(errMsg, 'error');
        this.saving = false;
      }
    });
  }

  // Security Methods
  savePassword(event: Event): void {
    event.preventDefault();
    this.clearAlert();

    const { currentPassword, newPassword, confirmPassword } = this.passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      this.showAlert('All password fields are required.', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      this.showAlert('New password and confirmation password do not match.', 'error');
      return;
    }

    if (newPassword.length < 6) {
      this.showAlert('New password must be at least 6 characters long.', 'error');
      return;
    }

    this.saving = true;

    this.authService.changePassword(currentPassword, newPassword).subscribe({
      next: (res: any) => {
        this.showAlert('Password changed successfully.');
        this.resetPasswordForm();
        this.saving = false;
      },
      error: (err) => {
        console.error('Error changing password', err);
        const errMsg = err.error?.error || 'Failed to update password. Please check your current password.';
        this.showAlert(errMsg, 'error');
        this.saving = false;
      }
    });
  }

  resetPasswordForm(): void {
    this.passwordForm = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
  }
}
