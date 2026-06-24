import { Component, OnInit, HostListener } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, MatSidenavModule, MatMenuModule],
  template: `
    <mat-sidenav-container class="min-h-screen bg-brand-cream font-sans piccollo-admin-theme" [hasBackdrop]="isMobile">
      <!-- Sidebar -->
      <mat-sidenav [mode]="isMobile ? 'over' : 'side'" [opened]="sidenavOpened" (closedStart)="sidenavOpened = false" class="w-64 border-r border-brand-green-dark border-0 !bg-brand-green text-white flex flex-col">
        <div class="flex flex-col h-full bg-brand-green text-white">
          <!-- Brand logo -->
          <div class="p-6 border-b border-brand-green-dark/40 flex flex-col shrink-0">
            <a routerLink="/home" class="font-display text-[24px] text-brand-gold tracking-[0.06em] no-underline">
              PICCOLLO
            </a>
            <span class="text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] mt-1">Management Hub</span>
          </div>

          <!-- Navigation Links -->
          <nav class="flex-1 px-4 py-6 flex flex-col gap-1.5 bg-brand-green">
            <a routerLink="/admin/dashboard" routerLinkActive="bg-white/10 text-brand-gold font-semibold"
               class="flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-white/5 hover:text-white transition-all no-underline text-[14px]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/>
                <rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>
              </svg>
              Dashboard Overview
            </a>
            <a routerLink="/admin/products" routerLinkActive="bg-white/10 text-brand-gold font-semibold"
               class="flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-white/5 hover:text-white transition-all no-underline text-[14px]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
              </svg>
              Products Catalog
            </a>
            <a routerLink="/admin/categories" routerLinkActive="bg-white/10 text-brand-gold font-semibold"
               class="flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-white/5 hover:text-white transition-all no-underline text-[14px]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 9h16M4 15h16M10 3L6 21M18 3l-4 18"/>
              </svg>
              Categories & Catalog
            </a>
            <a routerLink="/admin/coupons" routerLinkActive="bg-white/10 text-brand-gold font-semibold"
               class="flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-white/5 hover:text-white transition-all no-underline text-[14px]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>
                <line x1="7" y1="7" x2="7.01" y2="7"/>
              </svg>
              Promo Coupons
            </a>
            <a routerLink="/admin/orders" routerLinkActive="bg-white/10 text-brand-gold font-semibold"
               class="flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-white/5 hover:text-white transition-all no-underline text-[14px]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              Order Fulfillment
            </a>
            <a routerLink="/admin/users" routerLinkActive="bg-white/10 text-brand-gold font-semibold"
               class="flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-white/5 hover:text-white transition-all no-underline text-[14px]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              User Accounts
            </a>
          </nav>
        </div>
      </mat-sidenav>

      <mat-sidenav-content class="flex-1 flex flex-col min-w-0 bg-brand-cream min-h-screen">
        <!-- Top bar -->
        <header class="h-16 bg-white border-b border-brand-border/60 flex items-center justify-between px-6 md:px-8 shrink-0 relative z-50">
          <div class="flex items-center gap-4 flex-1">
            <!-- Toggle Hamburger Button for Mobile -->
            <button *ngIf="isMobile" (click)="toggleSidenav()" class="p-2 rounded-lg hover:bg-brand-cream text-brand-green transition-colors border-0 bg-transparent cursor-pointer flex items-center justify-center" title="Toggle Sidebar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>

            <!-- Sleek Mock Console Search Input -->
            <div class="relative max-w-xs w-full hidden md:block">
              <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </span>
              <input type="text" placeholder="Search Console (e.g. products, orders)..." 
                     class="pl-9 pr-4 py-1.5 w-full bg-brand-cream/40 border border-brand-border/50 rounded-full font-sans text-[12.5px] focus:outline-none focus:border-brand-green/60 focus:bg-white transition-all">
            </div>

            <!-- Title for mobile or small screens -->
            <h2 class="font-sans text-[13px] md:text-[14px] font-bold text-brand-green uppercase tracking-wider md:hidden">Management Hub</h2>
          </div>

          <div class="flex items-center gap-4.5">
            <!-- System Health Operational Status Tag -->
            <div class="hidden sm:flex items-center gap-2 bg-brand-tint border border-brand-green/10 px-3 py-1 rounded-full text-[11px] font-semibold text-brand-green">
              <span class="relative flex h-2 w-2">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              System: Active
            </div>

            <!-- Profile Dropdown Trigger Button -->
            <div class="relative">
              <button [matMenuTriggerFor]="profileMenu" 
                      (menuOpened)="isProfileDropdownOpen = true"
                      (menuClosed)="isProfileDropdownOpen = false"
                      class="flex items-center gap-2.5 p-1.5 pr-3 rounded-full hover:bg-brand-cream transition-all duration-200 border border-brand-border/30 bg-transparent cursor-pointer text-left focus:outline-none select-none">
                <!-- Avatar Circle -->
                <div class="w-8 h-8 rounded-full bg-brand-gold text-brand-green font-bold flex items-center justify-center text-[12.5px] shadow-sm flex-shrink-0">
                  {{ getInitials() }}
                </div>
                <!-- Admin Name & Chevron -->
                <div class="hidden md:flex flex-col pr-1">
                  <span class="text-[12.5px] font-semibold text-[#111] leading-tight">{{ currentUser?.name }}</span>
                  <span class="text-[10px] text-[#888]">Administrator</span>
                </div>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#777" stroke-width="2.5" stroke-linecap="round" class="transition-transform duration-200" [ngClass]="{'rotate-180': isProfileDropdownOpen}">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>

              <!-- Angular Material Profile Dropdown Menu Panel -->
              <mat-menu #profileMenu="matMenu" xPosition="before" class="piccollo-profile-mat-menu">
                <!-- Dropdown Header info -->
                <div class="profile-menu-header">
                  <span class="name truncate">{{ currentUser?.name }}</span>
                  <span class="email truncate">{{ currentUser?.email }}</span>
                  <span class="role-badge">Superuser</span>
                </div>

                <!-- Dropdown Links -->
                <div class="p-1 flex flex-col">
                  <a mat-menu-item routerLink="/admin/profile">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="3"/>
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                    </svg>
                    <span>Profile Settings</span>
                  </a>

                  <a mat-menu-item routerLink="/profile">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    </svg>
                    <span>Admin Panel (Legacy)</span>
                  </a>

                  <a mat-menu-item routerLink="/home">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
                    </svg>
                    <span>View Live Store</span>
                  </a>

                  <button mat-menu-item (click)="logout()" class="logout-item">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                    <span>Log Out Session</span>
                  </button>
                </div>
              </mat-menu>
            </div>

          </div>
        </header>

        <!-- Route Content -->
        <main class="flex-1 overflow-y-auto p-8 bg-brand-cream">
          <router-outlet></router-outlet>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `
})
export class AdminLayoutComponent implements OnInit {
  isMobile = false;
  sidenavOpened = true;
  isProfileDropdownOpen = false;

  constructor(private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize(): void {
    this.checkScreenSize();
  }

  checkScreenSize(): void {
    if (typeof window !== 'undefined') {
      const mobileState = window.innerWidth < 1024;
      if (mobileState !== this.isMobile) {
        this.isMobile = mobileState;
        this.sidenavOpened = !mobileState;
      }
    }
  }

  toggleSidenav(): void {
    this.sidenavOpened = !this.sidenavOpened;
  }

  get currentUser() {
    let user: any = null;
    this.authService.user$.subscribe(u => user = u);
    return user;
  }

  getInitials(): string {
    const name = this.currentUser?.name || 'Admin';
    return name.split(' ').map((n: string) => n[0]).join('').toUpperCase().substring(0, 2);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/admin/auth/login']);
  }
}
