import { Component, HostBinding, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe, NgIf } from '@angular/common';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AsyncPipe, NgIf],
  styles: [`
    .marquee-track { display: flex; width: max-content; }
    .marquee-content { padding-right: 2rem; }
    .marquee-track { animation: marquee 35s linear infinite; }
    .marquee-track:hover { animation-play-state: paused; }
    @keyframes marquee {
      0%   { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }
  `],
  template: `
    <!-- Announcement Marquee -->
    <div class="bg-brand-green overflow-hidden transition-all duration-300"
         [class]="scrolled ? 'max-h-0 py-0 opacity-0' : 'max-h-10 py-2 opacity-100'">
      <div class="marquee-track flex items-center whitespace-nowrap">
        <span class="marquee-content inline-flex items-center gap-8 font-sans text-[12px] md:text-[13px] tracking-wide text-[#d4c9b8]">
          <span>🌿 Get Premium Backpacks up to <strong class="text-brand-gold">30% off</strong> this week only!</span>
          <span class="text-brand-gold/40">✦</span>
          <span>🚚 Free shipping on orders over <strong class="text-brand-gold">£45</strong></span>
          <span class="text-brand-gold/40">✦</span>
          <span>🌱 New Tulsi & Ashwagandha blends — <strong class="text-brand-gold">just arrived</strong></span>
          <span class="text-brand-gold/40">✦</span>
          <span>🎁 Use code <strong class="text-brand-gold">HERB15</strong> for 15% off your first order</span>
          <span class="text-brand-gold/40">✦</span>
          <span>⭐ Rated 4.9/5 by over 12,000 customers</span>
          <span class="text-brand-gold/40">✦</span>
        </span>
        <span class="marquee-content inline-flex items-center gap-8 font-sans text-[12px] md:text-[13px] tracking-wide text-[#d4c9b8]" aria-hidden="true">
          <span>🌿 Get Premium Backpacks up to <strong class="text-brand-gold">30% off</strong> this week only!</span>
          <span class="text-brand-gold/40">✦</span>
          <span>🚚 Free shipping on orders over <strong class="text-brand-gold">£45</strong></span>
          <span class="text-brand-gold/40">✦</span>
          <span>🌱 New Tulsi & Ashwagandha blends — <strong class="text-brand-gold">just arrived</strong></span>
          <span class="text-brand-gold/40">✦</span>
          <span>🎁 Use code <strong class="text-brand-gold">HERB15</strong> for 15% off your first order</span>
          <span class="text-brand-gold/40">✦</span>
          <span>⭐ Rated 4.9/5 by over 12,000 customers</span>
          <span class="text-brand-gold/40">✦</span>
        </span>
      </div>
    </div>

    <!-- Nav -->
    <header class="bg-brand-cream border-b border-brand-border">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-[14px] md:py-[15px] flex items-center justify-between gap-4 md:gap-8">

        <a routerLink="/" class="font-display text-[22px] md:text-[26px] text-brand-green tracking-[0.06em] shrink-0 no-underline">
          PICCOLLO
        </a>

        <!-- Desktop Nav -->
        <nav class="hidden md:flex gap-7 items-center">
          <a routerLink="/home"     routerLinkActive="!text-brand-green font-semibold" class="font-sans text-[13.5px] text-[#3a3a3a] no-underline transition-colors duration-200 hover:text-brand-green whitespace-nowrap">Home</a>
          <a routerLink="/about"    routerLinkActive="!text-brand-green font-semibold" class="font-sans text-[13.5px] text-[#3a3a3a] no-underline transition-colors duration-200 hover:text-brand-green whitespace-nowrap">About</a>
          <a routerLink="/products" routerLinkActive="!text-brand-green font-semibold" class="font-sans text-[13.5px] text-[#3a3a3a] no-underline transition-colors duration-200 hover:text-brand-green whitespace-nowrap">Collections</a>
          <a routerLink="/blog"       routerLinkActive="!text-brand-green font-semibold" class="font-sans text-[13.5px] text-[#3a3a3a] no-underline transition-colors duration-200 hover:text-brand-green whitespace-nowrap">Blog</a>
          <a routerLink="/find-store" routerLinkActive="!text-brand-green font-semibold" class="font-sans text-[13.5px] text-[#3a3a3a] no-underline transition-colors duration-200 hover:text-brand-green whitespace-nowrap">Find Store</a>
        </nav>

        <!-- Desktop Actions -->
        <div class="hidden md:flex gap-[18px] items-center shrink-0">
          <button class="flex items-center gap-1.5 bg-transparent border-0 cursor-pointer font-sans text-[13px] text-[#3a3a3a] p-1 transition-colors duration-200 hover:text-brand-green whitespace-nowrap">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            Search
          </button>

          <ng-container *ngIf="auth.user$ | async as user; else loginLink">
            <a routerLink="/profile" class="font-sans text-[13px] text-[#3a3a3a] no-underline transition-colors duration-200 hover:text-brand-green whitespace-nowrap">
              {{ user.name }}
            </a>
          </ng-container>
          <ng-template #loginLink>
            <a routerLink="/auth/login" class="font-sans text-[13px] text-[#3a3a3a] no-underline transition-colors duration-200 hover:text-brand-green whitespace-nowrap">Login</a>
          </ng-template>

          <a routerLink="/cart" class="relative flex items-center gap-1.5 font-sans text-[13px] text-[#3a3a3a] no-underline transition-colors duration-200 hover:text-brand-green whitespace-nowrap">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            Cart
            <span *ngIf="(cart.count$ | async) as count"
                  class="absolute -top-2 -right-3 bg-brand-green text-white text-[10px] font-bold rounded-full w-[18px] h-[18px] flex items-center justify-center">
              {{ count }}
            </span>
          </a>
        </div>

        <!-- Mobile Actions -->
        <div class="flex md:hidden items-center gap-3 shrink-0">
          <a routerLink="/cart" class="relative text-[#3a3a3a]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            <span *ngIf="(cart.count$ | async) as count"
                  class="absolute -top-1.5 -right-1.5 bg-brand-green text-white text-[9px] font-bold rounded-full w-[15px] h-[15px] flex items-center justify-center">
              {{ count }}
            </span>
          </a>

          <!-- Hamburger -->
          <button (click)="toggleMenu()"
                  class="flex flex-col justify-center items-center w-8 h-8 gap-[5px] bg-transparent border-0 cursor-pointer p-0">
            <span class="block w-5 h-[1.5px] bg-[#3a3a3a] transition-all duration-200"
                  [class.rotate-45]="mobileMenuOpen" [class.translate-y-[6.5px]]="mobileMenuOpen"></span>
            <span class="block w-5 h-[1.5px] bg-[#3a3a3a] transition-all duration-200"
                  [class.opacity-0]="mobileMenuOpen"></span>
            <span class="block w-5 h-[1.5px] bg-[#3a3a3a] transition-all duration-200"
                  [class.-rotate-45]="mobileMenuOpen" [class.-translate-y-[6.5px]]="mobileMenuOpen"></span>
          </button>
        </div>

      </div>

      <!-- Mobile Menu Drawer -->
      <div *ngIf="mobileMenuOpen"
           class="md:hidden border-t border-brand-border bg-brand-cream px-4 py-5 flex flex-col gap-1">
        <a routerLink="/home"     (click)="closeMenu()" class="font-sans text-[14px] text-[#3a3a3a] no-underline py-2.5 border-b border-brand-border/50 transition-colors duration-200 hover:text-brand-green">Home</a>
        <a routerLink="/about"    (click)="closeMenu()" class="font-sans text-[14px] text-[#3a3a3a] no-underline py-2.5 border-b border-brand-border/50 transition-colors duration-200 hover:text-brand-green">About</a>
        <a routerLink="/products" (click)="closeMenu()" class="font-sans text-[14px] text-[#3a3a3a] no-underline py-2.5 border-b border-brand-border/50 transition-colors duration-200 hover:text-brand-green">Collections</a>
        <a routerLink="/blog"       (click)="closeMenu()" class="font-sans text-[14px] text-[#3a3a3a] no-underline py-2.5 border-b border-brand-border/50 transition-colors duration-200 hover:text-brand-green">Blog</a>
        <a routerLink="/find-store" (click)="closeMenu()" class="font-sans text-[14px] text-[#3a3a3a] no-underline py-2.5 border-b border-brand-border/50 transition-colors duration-200 hover:text-brand-green">Find Store</a>
        <div class="flex gap-4 pt-3">
          <a routerLink="/auth/login" (click)="closeMenu()" class="font-sans text-[13px] font-semibold text-brand-green no-underline">Login</a>
          <a routerLink="/profile" (click)="closeMenu()" class="font-sans text-[13px] font-semibold text-brand-green no-underline">Profile</a>
        </div>
      </div>

    </header>
  `,
})
export class HeaderComponent {
  mobileMenuOpen = false;
  scrolled = false;

  @HostBinding('class') get hostClass() {
    return `sticky top-0 z-50 block transition-shadow duration-300${this.scrolled ? ' shadow-md' : ''}`;
  }

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled = window.scrollY > 60;
  }

  toggleMenu() { this.mobileMenuOpen = !this.mobileMenuOpen; }
  closeMenu() { this.mobileMenuOpen = false; }

  constructor(public cart: CartService, public auth: AuthService) { }
}
