import { Component, signal, OnInit, computed } from '@angular/core';
import { NgClass, NgFor, NgIf, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService, AuthUser } from '../../shared/services/auth.service';
import { OrderService } from '../../shared/services/order.service';
import { ProductService, Product } from '../../shared/services/product.service';
import { AddressService, Address } from '../../shared/services/address.service';

type Tab = 'profile' | 'address' | 'orders' | 'settings' | 'admin';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [NgClass, NgFor, NgIf, RouterLink, FormsModule, CurrencyPipe],
  template: `
    <div class="min-h-screen bg-brand-cream">

      <!-- ══ PAGE BANNER ══ -->
      <div class="bg-brand-green">
        <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-10 md:py-14">
          <div class="flex items-center gap-5">
            <!-- Avatar ring -->
            <div class="relative shrink-0">
              <div class="w-[68px] h-[68px] md:w-[84px] md:h-[84px] rounded-full ring-2 ring-brand-gold/60 ring-offset-2 ring-offset-brand-green bg-brand-cream-dark flex items-center justify-center text-brand-green font-display text-[26px] md:text-[32px] tracking-wider select-none font-bold">
                {{ initials }}
              </div>
              <div class="absolute bottom-0.5 right-0.5 w-5 h-5 bg-brand-gold rounded-full border-2 border-brand-green flex items-center justify-center">
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="3" stroke-linecap="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2 mb-0.5">
                <h1 class="font-display text-[26px] md:text-[34px] tracking-[0.04em] text-brand-cream leading-tight font-bold">{{ profile.name }}</h1>
                <span class="bg-brand-gold/20 border border-brand-gold/40 text-brand-gold text-[10px] font-bold px-2.5 py-0.5 rounded-full tracking-wider uppercase">
                  {{ currentUser?.role === 'admin' ? 'Superuser' : 'Premium Member' }}
                </span>
              </div>
              <p class="font-sans text-[12.5px] text-brand-cream/60">{{ profile.email }}</p>
              <p class="font-sans text-[11.5px] text-brand-cream/40 mt-0.5">Member since 2026</p>
            </div>
            <!-- Quick stats (desktop only) -->
            <div class="hidden md:flex gap-6 shrink-0">
              <div *ngFor="let s of stats" class="text-center">
                <p class="font-display text-[22px] tracking-wide text-brand-gold font-bold">{{ s.value }}</p>
                <p class="font-sans text-[10px] text-brand-cream/50 tracking-[0.1em] uppercase mt-0.5">{{ s.label }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-8 md:py-10">
        <div class="flex flex-col md:flex-row gap-6 md:gap-8 items-start">

          <!-- ══ SIDEBAR — desktop ══ -->
          <aside class="hidden md:flex flex-col w-56 shrink-0 sticky top-24">

            <!-- Nav card -->
            <nav class="bg-white border border-brand-border rounded-2xl overflow-hidden shadow-sm">
              <div class="px-4 py-3 border-b border-brand-border">
                <p class="text-[10px] font-bold tracking-[0.2em] uppercase text-[#bbb]">My Account</p>
              </div>
              <div class="p-2">
                <button *ngFor="let tab of visibleTabs" (click)="setTab(tab.id)"
                  class="relative flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-lg transition-all duration-200 group"
                  [ngClass]="activeTab() === tab.id
                    ? 'bg-brand-tint text-brand-green'
                    : 'text-[#666] hover:bg-brand-cream hover:text-[#1a1a1a]'">

                  <!-- Active left accent -->
                  <span *ngIf="activeTab() === tab.id"
                    class="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-brand-green rounded-r-full"></span>

                  <!-- Icon -->
                  <span class="w-[18px] h-[18px] flex items-center justify-center shrink-0 transition-colors duration-200"
                    [ngClass]="activeTab() === tab.id ? 'text-brand-green' : 'text-[#aaa] group-hover:text-[#555]'"
                    [innerHTML]="tab.icon"></span>

                  <!-- Label + badge -->
                  <span class="flex-1 font-sans text-[13px]"
                    [ngClass]="activeTab() === tab.id ? 'font-semibold' : 'font-medium'">{{ tab.label }}</span>

                  <span *ngIf="tab.badge"
                    class="text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none"
                    [ngClass]="activeTab() === tab.id ? 'bg-brand-green text-white font-bold' : 'bg-brand-cream-dark text-[#888]'">
                    {{ tab.badge }}
                  </span>
                </button>
              </div>

              <!-- Divider + Sign out -->
              <div class="border-t border-brand-border p-2">
                <button (click)="signOut()" class="flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-lg font-sans text-[13px] font-medium text-[#c0392b] hover:bg-red-50 transition-colors duration-200">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                  Sign Out
                </button>
              </div>
            </nav>

            <!-- Back to store -->
            <a routerLink="/products"
              class="mt-3 flex items-center gap-2 px-3 py-2 font-sans text-[12px] text-[#999] no-underline hover:text-brand-green transition-colors duration-200 group">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="group-hover:-translate-x-0.5 transition-transform duration-200"><polyline points="15 18 9 12 15 6"/></svg>
              Back to Store
            </a>
          </aside>

          <!-- ══ MOBILE NAV ══ -->
          <div class="md:hidden w-full">
            <!-- Pill tab bar -->
            <div class="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar -mx-1 px-1">
              <button *ngFor="let tab of visibleTabs" (click)="setTab(tab.id)"
                class="flex items-center gap-2 shrink-0 px-4 py-2 rounded-full font-sans text-[12.5px] font-semibold transition-all duration-200 whitespace-nowrap border"
                [ngClass]="activeTab() === tab.id
                  ? 'bg-brand-green text-white border-brand-green shadow-sm'
                  : 'bg-white text-[#666] border-brand-border hover:border-brand-green/40 hover:text-brand-green'">
                <span class="w-3.5 h-3.5 flex items-center justify-center animate-pulse" [innerHTML]="tab.icon"></span>
                {{ tab.label }}
                <span *ngIf="tab.badge" class="text-[10px] font-bold bg-white/20 px-1.5 py-0.5 rounded-full leading-none font-bold"
                  [ngClass]="activeTab() === tab.id ? 'bg-white/25 text-white' : 'bg-brand-cream-dark text-[#888]'">
                  {{ tab.badge }}
                </span>
              </button>
            </div>
          </div>

          <!-- ══ MAIN CONTENT ══ -->
          <main class="flex-1 min-w-0 w-full">

            <!-- ─── PROFILE TAB ─── -->
            <ng-container *ngIf="activeTab() === 'profile'">

              <!-- Mobile stats strip -->
              <div class="md:hidden grid grid-cols-3 gap-3 mb-5">
                <div *ngFor="let s of stats" class="bg-white border border-brand-border rounded-xl py-4 text-center shadow-sm">
                  <p class="font-display text-[24px] tracking-wide text-brand-green font-bold">{{ s.value }}</p>
                  <p class="font-sans text-[10px] text-[#999] tracking-[0.08em] uppercase">{{ s.label }}</p>
                </div>
              </div>

              <div class="bg-white border border-brand-border rounded-2xl overflow-hidden shadow-sm">
                <div class="px-6 py-5 border-b border-brand-border flex items-center justify-between">
                  <div>
                    <h2 class="font-display text-[22px] tracking-[0.04em] text-[#1a1a1a] font-bold">Personal Info</h2>
                    <p class="font-sans text-[12px] text-[#999] mt-0.5">Manage your name, contact details and more</p>
                  </div>
                  <button *ngIf="!loadingProfile" (click)="editingProfile = !editingProfile"
                    class="text-[12px] font-semibold px-4 py-1.5 rounded-lg transition-colors duration-200 border"
                    [ngClass]="editingProfile
                      ? 'border-brand-border text-[#666] hover:bg-brand-cream-dark'
                      : 'border-brand-green text-brand-green hover:bg-brand-tint'">
                    {{ editingProfile ? 'Cancel' : 'Edit Profile' }}
                  </button>
                </div>
                <div class="p-6">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-5" *ngIf="!loadingProfile; else infoSkeleton">
                    <div>
                      <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">First Name</label>
                      <input *ngIf="editingProfile" [(ngModel)]="profile.firstName"
                        class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream focus:outline-none focus:border-brand-green transition-colors duration-200">
                      <p *ngIf="!editingProfile" class="font-sans text-[14px] text-[#1a1a1a] py-2.5 border-b border-dashed border-brand-border">{{ profile.firstName }}</p>
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">Last Name</label>
                      <input *ngIf="editingProfile" [(ngModel)]="profile.lastName"
                        class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream focus:outline-none focus:border-brand-green transition-colors duration-200">
                      <p *ngIf="!editingProfile" class="font-sans text-[14px] text-[#1a1a1a] py-2.5 border-b border-dashed border-brand-border">{{ profile.lastName }}</p>
                    </div>
                    <div class="sm:col-span-2">
                      <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">Email Address</label>
                      <input *ngIf="editingProfile" [(ngModel)]="profile.email"
                        class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream focus:outline-none focus:border-brand-green transition-colors duration-200" readonly>
                      <p *ngIf="!editingProfile" class="font-sans text-[14px] text-[#1a1a1a] py-2.5 border-b border-dashed border-brand-border">{{ profile.email }}</p>
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">Phone</label>
                      <input *ngIf="editingProfile" [(ngModel)]="profile.phone"
                        class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream focus:outline-none focus:border-brand-green transition-colors duration-200">
                      <p *ngIf="!editingProfile" class="font-sans text-[14px] text-[#1a1a1a] py-2.5 border-b border-dashed border-brand-border">{{ profile.phone }}</p>
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">Date of Birth</label>
                      <input *ngIf="editingProfile" [(ngModel)]="profile.dob" type="date"
                        class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream focus:outline-none focus:border-brand-green transition-colors duration-200">
                      <p *ngIf="!editingProfile" class="font-sans text-[14px] text-[#1a1a1a] py-2.5 border-b border-dashed border-brand-border">{{ profile.dob }}</p>
                    </div>
                  </div>
                  <div *ngIf="editingProfile && !loadingProfile" class="mt-6 flex gap-3">
                    <button (click)="saveProfile()"
                      class="bg-brand-green text-white px-6 py-2.5 rounded-lg font-sans text-[13.5px] font-semibold hover:bg-brand-green-dark transition-colors duration-200">
                      Save Changes
                    </button>
                    <button (click)="editingProfile = false"
                      class="border border-brand-border text-[#666] px-6 py-2.5 rounded-lg font-sans text-[13.5px] hover:bg-brand-cream-dark transition-colors duration-200">
                      Discard
                    </button>
                  </div>
                </div>
              </div>

              <!-- Personal Info Skeleton Template -->
              <ng-template #infoSkeleton>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 animate-pulse">
                  <div>
                    <div class="h-3 bg-brand-border/40 rounded w-20 mb-2.5"></div>
                    <div class="h-10 bg-brand-border/30 rounded-lg w-full"></div>
                  </div>
                  <div>
                    <div class="h-3 bg-brand-border/40 rounded w-20 mb-2.5"></div>
                    <div class="h-10 bg-brand-border/30 rounded-lg w-full"></div>
                  </div>
                  <div class="sm:col-span-2">
                    <div class="h-3 bg-brand-border/40 rounded w-28 mb-2.5"></div>
                    <div class="h-10 bg-brand-border/30 rounded-lg w-full"></div>
                  </div>
                  <div>
                    <div class="h-3 bg-brand-border/40 rounded w-16 mb-2.5"></div>
                    <div class="h-10 bg-brand-border/30 rounded-lg w-full"></div>
                  </div>
                  <div>
                    <div class="h-3 bg-brand-border/40 rounded w-24 mb-2.5"></div>
                    <div class="h-10 bg-brand-border/30 rounded-lg w-full"></div>
                  </div>
                </div>
              </ng-template>

              <!-- Recent Orders Shortcut -->
              <div class="mt-5 bg-white border border-brand-border rounded-2xl overflow-hidden shadow-sm">
                <div class="px-6 py-5 border-b border-brand-border flex items-center justify-between">
                  <h3 class="font-display text-[19px] tracking-[0.04em] text-[#1a1a1a] font-bold">Recent Orders</h3>
                  <button *ngIf="!loadingOrders" (click)="setTab('orders')"
                    class="font-sans text-[12px] font-semibold text-brand-green hover:underline">View All &rarr;</button>
                </div>
                <div class="divide-y divide-brand-border" *ngIf="!loadingOrders; else recentOrdersSkeleton">
                  <div *ngFor="let order of orders.slice(0, 3)" class="flex items-center gap-4 px-6 py-4">
                    <div class="w-9 h-9 rounded-lg bg-brand-tint flex items-center justify-center shrink-0">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="2" stroke-linecap="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class="font-sans text-[13px] font-semibold text-[#1a1a1a] truncate">{{ order.product }}</p>
                      <p class="font-sans text-[11.5px] text-[#999]">{{ order.id }} · {{ order.date }}</p>
                    </div>
                    <span class="text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0" [ngClass]="statusClass(order.status)">{{ order.status }}</span>
                    <a [routerLink]="['/order', order.id.replace('#','')]"
                      class="shrink-0 font-sans text-[12px] font-semibold text-brand-green no-underline hover:underline">View</a>
                  </div>
                  <div *ngIf="orders.length === 0" class="py-10 text-center font-sans text-[13px] text-[#bbb]">
                    You haven't placed any checkouts yet.
                  </div>
                </div>
              </div>

              <!-- Recent Orders Skeleton Template -->
              <ng-template #recentOrdersSkeleton>
                <div class="divide-y divide-brand-border animate-pulse">
                  <div *ngFor="let dummy of [1, 2, 3]" class="flex items-center gap-4 px-6 py-4">
                    <div class="w-9 h-9 rounded-lg bg-brand-border/40 shrink-0"></div>
                    <div class="flex-1 min-w-0">
                      <div class="h-3.5 bg-brand-border/40 rounded w-1/2 mb-2"></div>
                      <div class="h-3 bg-brand-border/30 rounded w-1/3"></div>
                    </div>
                    <div class="h-6 bg-brand-border/40 rounded-full w-16 shrink-0"></div>
                    <div class="h-4 bg-brand-border/30 rounded w-8 shrink-0"></div>
                  </div>
                </div>
              </ng-template>
            </ng-container>

            <!-- ─── ADDRESS TAB ─── -->
            <ng-container *ngIf="activeTab() === 'address'">
              <div class="bg-white border border-brand-border rounded-2xl overflow-hidden shadow-sm">
                <div class="px-6 py-5 border-b border-brand-border flex items-center justify-between">
                  <div>
                    <h2 class="font-display text-[22px] tracking-[0.04em] text-[#1a1a1a] font-bold">Saved Addresses</h2>
                    <p class="font-sans text-[12px] text-[#999] mt-0.5">{{ addresses.length }} address{{ addresses.length !== 1 ? 'es' : '' }} saved</p>
                  </div>
                  <button (click)="openAddAddress()"
                    class="flex items-center gap-1.5 text-[12px] font-semibold text-white bg-brand-green px-4 py-2 rounded-lg hover:bg-brand-green-dark transition-colors duration-200">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    Add New
                  </button>
                </div>

                <!-- Add/Edit form -->
                <div *ngIf="showAddressForm" class="p-6 border-b border-brand-border bg-brand-cream/50">
                  <p class="font-sans text-[12px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-4">
                    {{ editingAddressId ? 'Edit Address' : 'New Address' }}
                  </p>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div class="sm:col-span-2">
                      <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">Address Label</label>
                      <select [(ngModel)]="newAddress.label"
                        class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-white focus:outline-none focus:border-brand-green transition-colors duration-200">
                        <option value="Home">Home 🏠</option>
                        <option value="Office">Office 🏢</option>
                        <option value="Billing">Billing 💳</option>
                        <option value="Shipping">Shipping 📦</option>
                        <option value="Other">Other ✨</option>
                      </select>
                    </div>
                    <div class="sm:col-span-2">
                      <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">Street Address</label>
                      <input [(ngModel)]="newAddress.street" placeholder="123 Main Street"
                        class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-white focus:outline-none focus:border-brand-green transition-colors duration-200">
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">City</label>
                      <input [(ngModel)]="newAddress.city" placeholder="New York"
                        class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-white focus:outline-none focus:border-brand-green transition-colors duration-200">
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">State</label>
                      <input [(ngModel)]="newAddress.state" placeholder="NY"
                        class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-white focus:outline-none focus:border-brand-green transition-colors duration-200">
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">ZIP Code</label>
                      <input [(ngModel)]="newAddress.zip" placeholder="10001"
                        class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-white focus:outline-none focus:border-brand-green transition-colors duration-200">
                    </div>

                    <div class="sm:col-span-2 flex items-center gap-2 mt-2">
                      <input type="checkbox" id="default-checkbox" [(ngModel)]="newAddress.default"
                        class="w-4 h-4 text-brand-green border-brand-border rounded focus:ring-brand-green">
                      <label for="default-checkbox" class="font-sans text-[13px] text-[#666] select-none cursor-pointer">Set as default shipping address</label>
                    </div>
                  </div>
                  <div class="mt-4 flex gap-3">
                    <button (click)="saveAddress()"
                      class="bg-brand-green text-white px-5 py-2.5 rounded-lg font-sans text-[13px] font-semibold hover:bg-brand-green-dark transition-colors duration-200">
                      Save Address
                    </button>
                    <button (click)="showAddressForm = false; editingAddressId = null"
                      class="border border-brand-border text-[#666] px-5 py-2.5 rounded-lg font-sans text-[13px] hover:bg-brand-cream-dark transition-colors duration-200">
                      Cancel
                    </button>
                  </div>
                </div>

                <!-- Address cards -->
                <div class="divide-y divide-brand-border" *ngIf="!loadingAddresses; else addressSkeleton">
                  <div *ngFor="let addr of addresses"
                    class="p-6 flex items-start justify-between gap-4 hover:bg-brand-cream/30 transition-colors duration-150">
                    <div class="flex gap-4 items-start">
                      <div class="w-10 h-10 rounded-xl bg-brand-tint flex items-center justify-center shrink-0">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="2" stroke-linecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      </div>
                      <div>
                        <div class="flex items-center gap-2 mb-1">
                          <p class="font-sans text-[13.5px] font-semibold text-[#1a1a1a]">{{ addr.label }}</p>
                          <span *ngIf="addr.default" class="text-[10px] font-bold bg-brand-tint text-brand-green px-2 py-0.5 rounded-full tracking-wide">Default</span>
                        </div>
                        <p class="font-sans text-[13px] text-[#777] leading-[1.7]">
                          {{ addr.street }}<br>{{ addr.city }}, {{ addr.state }} {{ addr.zip }}<br>{{ addr.country }}
                        </p>
                      </div>
                    </div>
                    <div class="flex items-center gap-3 shrink-0 pt-0.5">
                      <button (click)="openEditAddress(addr)" class="font-sans text-[12px] font-semibold text-brand-green hover:underline transition-colors duration-200">Edit</button>
                      <span class="w-px h-3.5 bg-brand-border inline-block"></span>
                      <button (click)="removeAddress(addr.id)" class="font-sans text-[12px] font-semibold text-[#c0392b] hover:underline transition-colors duration-200">Remove</button>
                    </div>
                  </div>
                  <div *ngIf="addresses.length === 0" class="py-14 text-center">
                    <div class="w-12 h-12 rounded-full bg-brand-cream-dark flex items-center justify-center mx-auto mb-3">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#bbb" stroke-width="1.5" stroke-linecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    </div>
                    <p class="font-sans text-[13px] text-[#999]">No saved addresses yet.</p>
                  </div>
                </div>

                <!-- Saved Addresses Skeleton Template -->
                <ng-template #addressSkeleton>
                  <div class="divide-y divide-brand-border animate-pulse">
                    <div *ngFor="let dummy of [1, 2]" class="p-6 flex items-start justify-between gap-4">
                      <div class="flex gap-4 items-start w-full">
                        <div class="w-10 h-10 rounded-xl bg-brand-border/40 shrink-0"></div>
                        <div class="flex-1">
                          <div class="h-4 bg-brand-border/40 rounded w-24 mb-2.5"></div>
                          <div class="space-y-2">
                            <div class="h-3 bg-brand-border/30 rounded w-3/4"></div>
                            <div class="h-3 bg-brand-border/30 rounded w-1/2"></div>
                          </div>
                        </div>
                      </div>
                      <div class="flex items-center gap-3 shrink-0 pt-0.5">
                        <div class="h-3.5 bg-brand-border/30 rounded w-8"></div>
                        <span class="w-px h-3.5 bg-brand-border inline-block"></span>
                        <div class="h-3.5 bg-brand-border/30 rounded w-12"></div>
                      </div>
                    </div>
                  </div>
                </ng-template>
              </div>
            </ng-container>

            <!-- ─── ORDERS TAB ─── -->
            <ng-container *ngIf="activeTab() === 'orders'">
              <div class="bg-white border border-brand-border rounded-2xl overflow-hidden shadow-sm">
                <div class="px-6 py-5 border-b border-brand-border flex items-center justify-between">
                  <div>
                    <h2 class="font-display text-[22px] tracking-[0.04em] text-[#1a1a1a] font-bold">Order History</h2>
                    <p class="font-sans text-[12px] text-[#999] mt-0.5">{{ orders.length }} total orders</p>
                  </div>
                  <!-- Filter pills -->
                  <div class="hidden sm:flex gap-1.5">
                    <button *ngFor="let f of orderFilters" (click)="activeFilter = f"
                      class="text-[11px] font-semibold px-3 py-1.5 rounded-full border transition-colors duration-200"
                      [ngClass]="activeFilter === f
                        ? 'bg-brand-green text-white border-brand-green font-bold'
                        : 'text-[#888] border-brand-border hover:border-brand-green/40'">
                      {{ f }}
                    </button>
                  </div>
                </div>

                <!-- Mobile cards -->
                <div class="md:hidden divide-y divide-brand-border" *ngIf="!loadingOrders; else ordersSkeleton">
                  <div *ngFor="let order of filteredOrders" class="p-5">
                    <div class="flex items-start justify-between mb-2.5">
                      <div>
                        <p class="font-sans text-[13px] font-bold text-[#1a1a1a]">{{ order.id }}</p>
                        <p class="font-sans text-[11px] text-[#aaa] mt-0.5">{{ order.date }}</p>
                      </div>
                      <span class="text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0" [ngClass]="statusClass(order.status)">{{ order.status }}</span>
                    </div>
                    <p class="font-sans text-[12.5px] text-[#666] mb-3">{{ order.product }} &bull; {{ order.items }} item{{ order.items > 1 ? 's' : '' }}</p>
                    <div class="flex items-center justify-between">
                      <p class="font-sans text-[15px] font-bold text-brand-green">{{ order.total }}</p>
                      <a [routerLink]="['/order', order.id.replace('#','')]"
                        class="text-[12px] font-semibold text-white bg-brand-green px-4 py-1.5 rounded-lg no-underline hover:bg-brand-green-dark transition-colors duration-200">
                        View Details
                      </a>
                    </div>
                  </div>
                  <div *ngIf="filteredOrders.length === 0" class="py-12 text-center">
                    <p class="font-sans text-[13px] text-[#bbb]">No orders match this filter.</p>
                  </div>
                </div>

                <!-- Desktop table -->
                <div class="hidden md:block overflow-x-auto" *ngIf="!loadingOrders">
                  <table class="w-full">
                    <thead>
                      <tr class="bg-brand-cream/50 border-b border-brand-border">
                        <th class="text-left px-6 py-3.5 font-sans text-[10.5px] font-bold tracking-[0.15em] uppercase text-[#bbb]">Order</th>
                        <th class="text-left px-4 py-3.5 font-sans text-[10.5px] font-bold tracking-[0.15em] uppercase text-[#bbb]">Product</th>
                        <th class="text-left px-4 py-3.5 font-sans text-[10.5px] font-bold tracking-[0.15em] uppercase text-[#bbb]">Date</th>
                        <th class="text-left px-4 py-3.5 font-sans text-[10.5px] font-bold tracking-[0.15em] uppercase text-[#bbb]">Status</th>
                        <th class="text-right px-4 py-3.5 font-sans text-[10.5px] font-bold tracking-[0.15em] uppercase text-[#bbb]">Total</th>
                        <th class="px-6 py-3.5"></th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-brand-border">
                      <tr *ngFor="let order of filteredOrders"
                        class="hover:bg-brand-cream/25 transition-colors duration-150 group">
                        <td class="px-6 py-4">
                          <p class="font-sans text-[13px] font-bold text-[#1a1a1a] truncate w-36" [attr.title]="order.id">{{ '#' + order.id }}</p>
                          <p class="font-sans text-[11px] text-[#bbb] mt-0.5">{{ order.items }} item{{ order.items > 1 ? 's' : '' }}</p>
                        </td>
                        <td class="px-4 py-4 font-sans text-[13px] text-[#555]">{{ order.product }}</td>
                        <td class="px-4 py-4 font-sans text-[13px] text-[#888]">{{ order.date }}</td>
                        <td class="px-4 py-4">
                          <span class="text-[11px] font-semibold px-2.5 py-1 rounded-full" [ngClass]="statusClass(order.status)">{{ order.status }}</span>
                        </td>
                        <td class="px-4 py-4 text-right font-sans text-[14px] font-bold text-brand-green">{{ order.total }}</td>
                        <td class="px-6 py-4 text-right">
                          <a [routerLink]="['/order', order.id.replace('#','')]"
                            class="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-green border border-brand-green px-3 py-1.5 rounded-lg no-underline hover:bg-brand-tint transition-colors duration-200">
                            Details
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
                          </a>
                        </td>
                      </tr>
                      <tr *ngIf="filteredOrders.length === 0">
                        <td colspan="6" class="px-6 py-12 text-center font-sans text-[13px] text-[#bbb]">No orders match this filter.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- Unified Orders History Skeleton Template -->
                <ng-template #ordersSkeleton>
                  <!-- Mobile Skeleton -->
                  <div class="md:hidden divide-y divide-brand-border animate-pulse">
                    <div *ngFor="let dummy of [1, 2, 3]" class="p-5">
                      <div class="flex items-start justify-between mb-2.5">
                        <div>
                          <div class="h-4 bg-brand-border/40 rounded w-24 mb-1"></div>
                          <div class="h-3.5 bg-brand-border/30 rounded w-16"></div>
                        </div>
                        <div class="h-6 bg-brand-border/40 rounded-full w-20"></div>
                      </div>
                      <div class="h-3.5 bg-brand-border/30 rounded w-3/4 mb-4"></div>
                      <div class="flex items-center justify-between">
                        <div class="h-5 bg-brand-border/40 rounded w-14"></div>
                        <div class="h-8 bg-brand-border/40 rounded-lg w-24"></div>
                      </div>
                    </div>
                  </div>

                  <!-- Desktop Skeleton -->
                  <div class="hidden md:block overflow-x-auto animate-pulse">
                    <table class="w-full">
                      <thead>
                        <tr class="bg-brand-cream/50 border-b border-brand-border">
                          <th class="text-left px-6 py-3.5 font-sans text-[10.5px] font-bold tracking-[0.15em] uppercase text-[#bbb]">Order</th>
                          <th class="text-left px-4 py-3.5 font-sans text-[10.5px] font-bold tracking-[0.15em] uppercase text-[#bbb]">Product</th>
                          <th class="text-left px-4 py-3.5 font-sans text-[10.5px] font-bold tracking-[0.15em] uppercase text-[#bbb]">Date</th>
                          <th class="text-left px-4 py-3.5 font-sans text-[10.5px] font-bold tracking-[0.15em] uppercase text-[#bbb]">Status</th>
                          <th class="text-right px-4 py-3.5 font-sans text-[10.5px] font-bold tracking-[0.15em] uppercase text-[#bbb]">Total</th>
                          <th class="px-6 py-3.5"></th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-brand-border">
                        <tr *ngFor="let dummy of [1, 2, 3, 4]">
                          <td class="px-6 py-4">
                            <div class="h-4 bg-brand-border/40 rounded w-20 mb-1.5"></div>
                            <div class="h-3 bg-brand-border/30 rounded w-12"></div>
                          </td>
                          <td class="px-4 py-4">
                            <div class="h-4 bg-brand-border/40 rounded w-44"></div>
                          </td>
                          <td class="px-4 py-4">
                            <div class="h-4 bg-brand-border/30 rounded w-24"></div>
                          </td>
                          <td class="px-4 py-4">
                            <div class="h-6 bg-brand-border/40 rounded-full w-20"></div>
                          </td>
                          <td class="px-4 py-4 text-right">
                            <div class="h-4 bg-brand-border/40 rounded w-14 inline-block"></div>
                          </td>
                          <td class="px-6 py-4 text-right">
                            <div class="h-8 bg-brand-border/40 rounded-lg w-20 inline-block"></div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </ng-template>
              </div>
            </ng-container>

            <!-- ─── SETTINGS TAB ─── -->
            <ng-container *ngIf="activeTab() === 'settings'">
              <div class="flex flex-col gap-5">

                <!-- Notifications -->
                <div class="bg-white border border-brand-border rounded-2xl overflow-hidden shadow-sm">
                  <div class="px-6 py-5 border-b border-brand-border">
                    <h2 class="font-display text-[22px] tracking-[0.04em] text-[#1a1a1a] font-bold">Notifications</h2>
                    <p class="font-sans text-[12px] text-[#999] mt-0.5">Choose what you hear about</p>
                  </div>
                  <div class="divide-y divide-brand-border">
                    <div *ngFor="let n of notificationSettings" class="flex items-center justify-between px-6 py-4 gap-4">
                      <div class="flex-1 min-w-0">
                        <p class="font-sans text-[13.5px] font-medium text-[#1a1a1a]">{{ n.label }}</p>
                        <p class="font-sans text-[12px] text-[#aaa] mt-0.5">{{ n.desc }}</p>
                      </div>
                      <button (click)="toggleNotification(n)"
                        class="relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none shrink-0"
                        [ngClass]="n.enabled ? 'bg-brand-green' : 'bg-[#e0e0e0]'">
                        <span class="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300"
                          [ngClass]="n.enabled ? 'translate-x-5' : 'translate-x-0'"></span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Password -->
                <div class="bg-white border border-brand-border rounded-2xl overflow-hidden shadow-sm">
                  <div class="px-6 py-5 border-b border-brand-border">
                    <h2 class="font-display text-[22px] tracking-[0.04em] text-[#1a1a1a] font-bold">Change Password</h2>
                    <p class="font-sans text-[12px] text-[#999] mt-0.5">Keep your account secure</p>
                  </div>
                  <div class="p-6">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
                      <div class="sm:col-span-2">
                        <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">Current Password</label>
                        <input type="password" placeholder="••••••••" [(ngModel)]="passwordForm.currentPassword"
                          class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream focus:outline-none focus:border-brand-green transition-colors duration-200">
                      </div>
                      <div>
                        <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">New Password</label>
                        <input type="password" placeholder="••••••••" [(ngModel)]="passwordForm.newPassword"
                          class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream focus:outline-none focus:border-brand-green transition-colors duration-200">
                      </div>
                      <div>
                        <label class="block text-[11px] font-bold tracking-[0.14em] uppercase text-[#bbb] mb-1.5">Confirm Password</label>
                        <input type="password" placeholder="••••••••" [(ngModel)]="passwordForm.confirmPassword"
                          class="w-full border border-brand-border rounded-lg px-3.5 py-2.5 font-sans text-[13.5px] bg-brand-cream focus:outline-none focus:border-brand-green transition-colors duration-200">
                      </div>
                    </div>
                    <button (click)="changePassword()" class="mt-5 bg-brand-green text-white px-6 py-2.5 rounded-lg font-sans text-[13.5px] font-semibold hover:bg-brand-green-dark transition-colors duration-200">
                      Update Password
                    </button>
                  </div>
                </div>
              </div>
            </ng-container>

            <!-- ─── ADMIN PANEL TAB ─── -->
            <ng-container *ngIf="activeTab() === 'admin'">
              <div class="bg-white border border-brand-border rounded-2xl overflow-hidden shadow-md">
                
                <!-- Admin Header -->
                <div class="px-6 py-5 border-b border-brand-border bg-brand-green text-brand-cream flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div>
                    <h2 class="font-display text-[22px] tracking-[0.04em] font-bold flex items-center gap-2">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-brand-gold animate-bounce"><path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14a1 1 0 0 0 1-1v-1H4v1a1 1 0 0 0 1 1z"/></svg>
                      Admin Dashboard
                    </h2>
                    <p class="font-sans text-[12px] text-brand-cream/70 mt-0.5">Manage backpack store products, order fulfillments, and user roles</p>
                  </div>
                  <div class="flex gap-1 bg-white/10 p-1 rounded-lg">
                    <button *ngFor="let subTab of ['products', 'orders', 'users']" (click)="setAdminSubTab(subTab)"
                      class="font-sans text-[11.5px] font-semibold px-3 py-1.5 rounded-md transition-colors uppercase tracking-wider"
                      [ngClass]="activeAdminSubTab === subTab ? 'bg-brand-gold text-brand-green font-bold shadow-sm' : 'text-brand-cream hover:bg-white/5'">
                      {{ subTab }}
                    </button>
                  </div>
                </div>

                <!-- ══ SUBTAB 1: PRODUCTS INVENTORY ══ -->
                <div *ngIf="activeAdminSubTab === 'products'" class="p-6">
                  <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div class="relative max-w-xs w-full">
                      <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                      </span>
                      <input type="text" [(ngModel)]="productSearch" placeholder="Search products by name/category..."
                        class="pl-9 pr-4 py-2 w-full border border-brand-border rounded-lg font-sans text-[13px] focus:outline-none focus:border-brand-green transition-colors">
                    </div>
                    <button (click)="openAddProductForm()"
                      class="flex items-center gap-1.5 text-[12px] font-semibold text-white bg-brand-green px-4 py-2.5 rounded-lg hover:bg-brand-green-dark transition-colors">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                      Add New Product
                    </button>
                  </div>

                  <!-- Add/Edit Product sliding drawer/overlay form -->
                  <div *ngIf="showProductForm" class="mb-8 border border-brand-green/20 rounded-xl bg-brand-cream/30 p-5 shadow-inner">
                    <h3 class="font-display text-[17px] font-bold text-brand-green mb-4">{{ editingProductId ? 'Edit Product Details' : 'Register New Product' }}</h3>
                    
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label class="block text-[11px] font-bold uppercase tracking-wider text-[#999] mb-1">Product Name</label>
                        <input type="text" [(ngModel)]="productForm.name" placeholder="e.g. Ascent Pro Pack" class="w-full border border-brand-border rounded-lg px-3 py-2 font-sans text-[13px] bg-white">
                      </div>
                      <div>
                        <label class="block text-[11px] font-bold uppercase tracking-wider text-[#999] mb-1">Category</label>
                        <select [(ngModel)]="productForm.category" class="w-full border border-brand-border rounded-lg px-3 py-2 font-sans text-[13px] bg-white">
                          <option value="Travel">Travel</option>
                          <option value="Daily">Daily</option>
                          <option value="Work">Work</option>
                          <option value="Sport">Sport</option>
                        </select>
                      </div>
                      <div>
                        <label class="block text-[11px] font-bold uppercase tracking-wider text-[#999] mb-1">Primary Color Filter</label>
                        <input type="text" [(ngModel)]="productForm.color" placeholder="e.g. green, blue, tan" class="w-full border border-brand-border rounded-lg px-3 py-2 font-sans text-[13px] bg-white">
                      </div>
                      <div>
                        <label class="block text-[11px] font-bold uppercase tracking-wider text-[#999] mb-1">Price ($)</label>
                        <input type="number" [(ngModel)]="productForm.price" placeholder="e.g. 149" class="w-full border border-brand-border rounded-lg px-3 py-2 font-sans text-[13px] bg-white">
                      </div>
                      <div>
                        <label class="block text-[11px] font-bold uppercase tracking-wider text-[#999] mb-1">Original Price (Cross-out)</label>
                        <input type="number" [(ngModel)]="productForm.original" placeholder="e.g. 189" class="w-full border border-brand-border rounded-lg px-3 py-2 font-sans text-[13px] bg-white">
                      </div>
                      <div>
                        <label class="block text-[11px] font-bold uppercase tracking-wider text-[#999] mb-1">Main Image URL</label>
                        <input type="text" [(ngModel)]="productForm.img" placeholder="/images/backpacks/..." class="w-full border border-brand-border rounded-lg px-3 py-2 font-sans text-[13px] bg-white">
                      </div>
                      
                      <div class="md:col-span-3">
                        <label class="block text-[11px] font-bold uppercase tracking-wider text-[#999] mb-1">Hex Color Swatches (Comma-separated)</label>
                        <input type="text" [(ngModel)]="productForm.dots" placeholder="e.g. #1c3829,#2d2d2d,#c4a882" class="w-full border border-brand-border rounded-lg px-3 py-2 font-sans text-[13px] bg-white">
                      </div>

                      <div class="md:col-span-3">
                        <label class="block text-[11px] font-bold uppercase tracking-wider text-[#999] mb-1">Gallery Image URLs (Comma-separated)</label>
                        <input type="text" [(ngModel)]="productForm.images" placeholder="e.g. /images/img1.jpg,/images/img2.jpg" class="w-full border border-brand-border rounded-lg px-3 py-2 font-sans text-[13px] bg-white">
                      </div>

                      <div class="md:col-span-3">
                        <label class="block text-[11px] font-bold uppercase tracking-wider text-[#999] mb-1">Description</label>
                        <textarea [(ngModel)]="productForm.description" rows="3" placeholder="Describe the premium attributes..." class="w-full border border-brand-border rounded-lg px-3 py-2 font-sans text-[13px] bg-white"></textarea>
                      </div>

                      <div class="md:col-span-3">
                        <label class="block text-[11px] font-bold uppercase tracking-wider text-[#999] mb-1">Specifications (Comma-separated)</label>
                        <input type="text" [(ngModel)]="productForm.specifications" placeholder="e.g. Volume: 35L,Weight: 1.2kg" class="w-full border border-brand-border rounded-lg px-3 py-2 font-sans text-[13px] bg-white">
                      </div>

                      <div class="md:col-span-3">
                        <label class="block text-[11px] font-bold uppercase tracking-wider text-[#999] mb-1">Key Features (Comma-separated)</label>
                        <input type="text" [(ngModel)]="productForm.features" placeholder="e.g. Waterproof coating,Secret passport slot" class="w-full border border-brand-border rounded-lg px-3 py-2 font-sans text-[13px] bg-white">
                      </div>
                    </div>

                    <div class="mt-5 flex gap-2">
                      <button (click)="submitProductForm()"
                        class="bg-brand-green text-white px-5 py-2 rounded-lg font-sans text-[12.5px] font-semibold hover:bg-brand-green-dark transition-colors">
                        {{ editingProductId ? 'Save Product' : 'Create Product' }}
                      </button>
                      <button (click)="closeProductForm()"
                        class="border border-brand-border text-[#666] px-5 py-2 rounded-lg font-sans text-[12.5px] hover:bg-brand-cream-dark transition-colors">
                        Cancel
                      </button>
                    </div>
                  </div>

                  <!-- Products Grid -->
                  <div class="overflow-x-auto border border-brand-border rounded-xl">
                    <table class="w-full text-left font-sans text-[13px]">
                      <thead>
                        <tr class="bg-brand-cream/60 border-b border-brand-border">
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Product</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Category</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Color Filter</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Price</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Original</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Rating</th>
                          <th class="px-4 py-3 text-right"></th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-brand-border">
                        <tr *ngFor="let prod of filteredProductsList" class="hover:bg-brand-cream/10 transition-colors">
                          <td class="px-4 py-3.5 flex items-center gap-3">
                            <img [src]="prod.img" [alt]="prod.name" class="w-10 h-10 object-cover rounded-lg bg-brand-cream border border-brand-border">
                            <div>
                              <p class="font-semibold text-[#1a1a1a]">{{ prod.name }}</p>
                              <p class="text-[11px] text-[#999]">ID: {{ prod.id }}</p>
                            </div>
                          </td>
                          <td class="px-4 py-3.5 text-[#555]">{{ prod.category }}</td>
                          <td class="px-4 py-3.5"><span class="capitalize bg-brand-tint text-brand-green px-2 py-0.5 rounded-full text-[11px] font-semibold">{{ prod.color }}</span></td>
                          <td class="px-4 py-3.5 font-bold text-brand-green">{{ prod.price | currency }}</td>
                          <td class="px-4 py-3.5 text-[#aaa] line-through">{{ prod.original | currency }}</td>
                          <td class="px-4 py-3.5 text-brand-gold font-semibold">{{ prod.rating }} ★ <span class="text-[#bbb] font-normal">({{ prod.reviews }})</span></td>
                          <td class="px-4 py-3.5 text-right whitespace-nowrap">
                            <button (click)="openEditProductForm(prod)" class="text-brand-green font-semibold hover:underline mr-3">Edit</button>
                            <button (click)="deleteProduct(prod.id)" class="text-[#c0392b] font-semibold hover:underline">Delete</button>
                          </td>
                        </tr>
                        <tr *ngIf="filteredProductsList.length === 0">
                          <td colspan="7" class="px-4 py-12 text-center text-[#bbb]">No matching products in catalog.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <!-- ══ SUBTAB 2: ORDER FULFILLMENT ══ -->
                <div *ngIf="activeAdminSubTab === 'orders'" class="p-6">
                  <div class="mb-5 flex flex-wrap gap-2 items-center justify-between">
                    <h3 class="font-display text-[17px] font-bold text-[#1a1a1a]">Fulfillment Center</h3>
                    <span class="bg-brand-tint text-brand-green text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider font-bold">{{ adminOrders.length }} checkouts logged</span>
                  </div>

                  <div class="overflow-x-auto border border-brand-border rounded-xl">
                    <table class="w-full text-left font-sans text-[13px]">
                      <thead>
                        <tr class="bg-brand-cream/60 border-b border-brand-border">
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Order ID</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Customer</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Date Placed</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Backpacks</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Total</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Fulfillment Status</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-brand-border">
                        <tr *ngFor="let order of adminOrders" class="hover:bg-brand-cream/10 transition-colors">
                          <td class="px-4 py-4 font-bold text-[#1a1a1a]">
                            <a [routerLink]="['/order', order.id]" class="hover:text-brand-green hover:underline">
                              #{{ order.id.substring(0, 8).toUpperCase() }}
                            </a>
                          </td>
                          <td class="px-4 py-4">
                            <p class="font-semibold">{{ order.user?.name || 'Customer' }}</p>
                            <p class="text-[11px] text-[#999]">{{ order.user?.email }}</p>
                          </td>
                          <td class="px-4 py-4 text-[#888]">{{ formatDate(order.createdAt) }}</td>
                          <td class="px-4 py-4 max-w-[200px] truncate">
                            <span *ngFor="let item of order.items; let last = last" class="text-[#555] text-[12.5px]">
                              {{ item.product?.name || 'Backpack' }} (x{{ item.quantity }}){{ !last ? ', ' : '' }}
                            </span>
                          </td>
                          <td class="px-4 py-4 font-bold text-brand-green">{{ order.total | currency }}</td>
                          <td class="px-4 py-4">
                            <select [ngModel]="order.status" (ngModelChange)="updateOrderStatus(order.id, $event)"
                              class="font-sans text-[12px] font-semibold border rounded-lg px-2 py-1.5 focus:outline-none transition-colors"
                              [ngClass]="statusSelectClass(order.status)">
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                        <tr *ngIf="adminOrders.length === 0">
                          <td colspan="6" class="px-4 py-12 text-center text-[#bbb]">No checkout history logged yet.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <!-- ══ SUBTAB 3: USERS DIRECTORY ══ -->
                <div *ngIf="activeAdminSubTab === 'users'" class="p-6">
                  <div class="mb-5 flex flex-wrap gap-2 items-center justify-between">
                    <h3 class="font-display text-[17px] font-bold text-[#1a1a1a]">Accounts Directory</h3>
                    <span class="bg-brand-tint text-brand-green text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider font-bold">{{ adminUsers.length }} registered members</span>
                  </div>

                  <div class="overflow-x-auto border border-brand-border rounded-xl">
                    <table class="w-full text-left font-sans text-[13px]">
                      <thead>
                        <tr class="bg-brand-cream/60 border-b border-brand-border">
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Member</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Email Address</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">Joined Date</th>
                          <th class="px-4 py-3 font-bold text-[#bbb] uppercase text-[10px] tracking-wider">System Role</th>
                          <th class="px-4 py-3 text-right"></th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-brand-border">
                        <tr *ngFor="let user of adminUsers" class="hover:bg-brand-cream/10 transition-colors">
                          <td class="px-4 py-4 flex items-center gap-2.5">
                            <div class="w-8 h-8 rounded-full bg-brand-cream-dark border flex items-center justify-center font-bold text-brand-green text-[12px] font-bold">
                              {{ user.name.split(' ')[0][0] }}{{ user.name.split(' ')[1] ? user.name.split(' ')[1][0] : '' }}
                            </div>
                            <span class="font-semibold text-[#1a1a1a]">{{ user.name }}</span>
                          </td>
                          <td class="px-4 py-4 text-[#555] font-mono text-[12.5px]">{{ user.email }}</td>
                          <td class="px-4 py-4 text-[#888]">{{ formatDate(user.createdAt) }}</td>
                          <td class="px-4 py-4">
                            <span class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                              [ngClass]="user.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-brand-tint text-brand-green'">
                              <svg *ngIf="user.role === 'admin'" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="inline"><path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14a1 1 0 0 0 1-1v-1H4v1a1 1 0 0 0 1 1z"/></svg>
                              {{ user.role === 'admin' ? 'Administrator' : 'Customer' }}
                            </span>
                          </td>
                          <td class="px-4 py-4 text-right">
                            <button *ngIf="user.id !== currentUser?.id" (click)="toggleUserRole(user)"
                              class="font-semibold text-brand-green hover:underline">
                              Promote to {{ user.role === 'admin' ? 'Customer' : 'Admin' }}
                            </button>
                            <span *ngIf="user.id === currentUser?.id" class="text-[11.5px] text-[#bbb] italic">You (Superuser)</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </ng-container>

          </main>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  `],
})
export class ProfileComponent implements OnInit {
  currentUser: AuthUser | null = null;
  activeTab = signal<Tab>('profile');
  editingProfile = false;
  addingAddress = false;
  activeFilter = 'All';
  orderFilters = ['All', 'Delivered', 'Processing', 'Shipped', 'Cancelled'];

  // Loading states for premium skeletons
  loadingProfile = false;
  loadingAddresses = false;
  loadingOrders = false;

  loadedUserId: string | null = null;

  // Admin states
  activeAdminSubTab = 'products';
  productSearch = '';
  allProducts: Product[] = [];
  adminOrders: any[] = [];
  adminUsers: any[] = [];
  showProductForm = false;
  editingProductId: number | null = null;

  productForm = {
    name: '',
    category: 'Travel',
    color: '',
    img: '',
    price: 0,
    original: 0,
    dots: '',
    images: '',
    description: '',
    specifications: '',
    features: ''
  };

  profile = {
    firstName: '',
    lastName: '',
    get name() { return `${this.firstName} ${this.lastName}`; },
    email: '',
    phone: '+1 (555) 234-5678',
    dob: '1992-06-14',
  };

  get initials() {
    const f = this.profile.firstName ? this.profile.firstName[0] : 'U';
    const l = this.profile.lastName ? this.profile.lastName[0] : 'R';
    return `${f}${l}`.toUpperCase();
  }

  stats = [
    { value: '0', label: 'Orders' },
    { value: '2', label: 'Saved' },
    { value: '5.0★', label: 'Rating' },
  ];

  baseTabs: { id: Tab; label: string; icon: string; badge?: string }[] = [
    {
      id: 'profile', label: 'Profile',
      icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    },
    {
      id: 'address', label: 'Address',
      icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    },
    {
      id: 'orders', label: 'Orders', badge: '0',
      icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>`,
    },
    {
      id: 'settings', label: 'Settings',
      icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M12 2v2m0 18v-2m7.07-2.07l-1.41-1.41M4.93 19.07l1.41-1.41M22 12h-2M4 12H2"/></svg>`,
    },
  ];

  get visibleTabs(): { id: Tab; label: string; icon: string; badge?: string }[] {
    const list = [...this.baseTabs];
    if (this.currentUser?.role === 'admin') {
      list.push({
        id: 'admin', label: 'Admin Panel',
        icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14a1 1 0 0 0 1-1v-1H4v1a1 1 0 0 0 1 1z"/></svg>`,
      });
    }
    return list;
  }

  addresses: Address[] = [];
  showAddressForm = false;
  editingAddressId: string | null = null;
  newAddress = { label: 'Home', street: '', city: '', state: '', zip: '', country: 'India', default: false };
  passwordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };

  orders: any[] = [];

  get filteredOrders() {
    if (this.activeFilter === 'All') return this.orders;
    return this.orders.filter(o => o.status === this.activeFilter);
  }

  notificationSettings = [
    { label: 'Order Updates', desc: 'Status changes, shipping confirmations, delivery alerts', enabled: true },
    { label: 'Promotions & Offers', desc: 'Deals, seasonal discounts, and member exclusives', enabled: false },
    { label: 'Restocks', desc: 'Alert when a wishlisted item is back in stock', enabled: true },
    { label: 'Newsletter', desc: 'Weekly curated content and style guides from our blog', enabled: false },
  ];

  constructor(
    private authService: AuthService,
    private orderService: OrderService,
    private productService: ProductService,
    private addressService: AddressService
  ) { }

  ngOnInit() {
    this.authService.user$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        const names = user.name.split(' ');
        this.profile.firstName = names[0] || 'Alex';
        this.profile.lastName = names.slice(1).join(' ') || 'Morgan';
        this.profile.email = user.email;

        // Prevent duplicate trigger cascades on BehaviorSubject session restorations
        if (this.loadedUserId !== user.id) {
          this.loadedUserId = user.id;

          // Fetch User Addresses and Orders dynamically from backend
          this.loadAddresses();
          this.loadUserOrders();

          // Fetch user phone, dob, and notification preferences
          this.loadingProfile = true;
          this.authService.fetchProfile().subscribe({
            next: (res) => {
              this.loadingProfile = false;
              const u = res.user;
              if (u) {
                this.profile.phone = u.phone || '';
                this.profile.dob = u.dob || '';
                this.notificationSettings[0].enabled = u.orderUpdates;
                this.notificationSettings[1].enabled = u.promotions;
                this.notificationSettings[2].enabled = u.restocks;
                this.notificationSettings[3].enabled = u.newsletter;
              }
            },
            error: (err) => {
              this.loadingProfile = false;
              console.error('Error fetching full user profile details:', err);
            }
          });

          // If user is admin, preload admin directories
          if (user.role === 'admin') {
            this.loadProducts();
            this.loadAdminOrders();
            this.loadAdminUsers();
          }
        }
      } else {
        this.loadedUserId = null;
      }
    });
  }

  loadUserOrders() {
    this.loadingOrders = true;
    this.orderService.getOrders().subscribe({
      next: (dbOrders) => {
        this.orders = dbOrders.map(o => {
          const itemsList = o.items || [];
          const itemNames = itemsList.map(item => item.product?.name || 'Backpack').join(', ');
          const formattedTotal = '$' + o.total.toFixed(2);

          const dateObj = new Date(o.createdAt);
          const formattedDate = dateObj.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          });

          const capitalizedStatus = (o.status.charAt(0).toUpperCase() + o.status.slice(1)) as any;

          return {
            // id: `#${o.id.substring(0, 8).toUpperCase()}`,
            id: o.id,
            product: itemNames || 'Backpack',
            date: formattedDate,
            status: capitalizedStatus,
            items: itemsList.reduce((sum, item) => sum + item.quantity, 0),
            total: formattedTotal
          };
        });

        // Update orders tab badge
        const ordersTab = this.baseTabs.find(t => t.id === 'orders');
        if (ordersTab) ordersTab.badge = this.orders.length.toString();

        // Update stats
        this.stats[0].value = this.orders.length.toString();
        this.loadingOrders = false;
      },
      error: (err) => {
        this.loadingOrders = false;
        console.error('Error loading user orders:', err);
      }
    });
  }

  // Admin CRUD methods for Products
  loadProducts() {
    this.productService.getProducts().subscribe({
      next: (prods) => this.allProducts = prods,
      error: (err) => console.error('Error fetching admin products catalog:', err)
    });
  }

  get filteredProductsList() {
    if (!this.productSearch) return this.allProducts;
    const query = this.productSearch.toLowerCase();
    return this.allProducts.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    );
  }

  openAddProductForm() {
    this.editingProductId = null;
    this.productForm = {
      name: '',
      category: 'Travel',
      color: '',
      img: '',
      price: 0,
      original: 0,
      dots: '',
      images: '',
      description: '',
      specifications: '',
      features: ''
    };
    this.showProductForm = true;
  }

  openEditProductForm(prod: any) {
    this.editingProductId = prod.id;
    this.productForm = {
      name: prod.name,
      category: prod.category,
      color: prod.color,
      img: prod.img,
      price: prod.price,
      original: prod.original,
      dots: Array.isArray(prod.dots) ? prod.dots.join(',') : (prod.dots || ''),
      images: Array.isArray(prod.images) ? prod.images.join(',') : (prod.images || ''),
      description: prod.description || '',
      specifications: Array.isArray(prod.specifications) ? prod.specifications.join(',') : (prod.specifications || ''),
      features: Array.isArray(prod.features) ? prod.features.join(',') : (prod.features || '')
    };
    this.showProductForm = true;
  }

  closeProductForm() {
    this.showProductForm = false;
    this.editingProductId = null;
  }

  submitProductForm() {
    // Basic validations
    if (!this.productForm.name || !this.productForm.color || !this.productForm.img || !this.productForm.price) {
      alert('Please fill out all core fields: Name, Color Filter, Price and Main Image URL.');
      return;
    }

    const data = {
      name: this.productForm.name,
      category: this.productForm.category,
      color: this.productForm.color,
      img: this.productForm.img,
      price: Number(this.productForm.price),
      original: Number(this.productForm.original || this.productForm.price),
      dots: this.productForm.dots ? this.productForm.dots.split(',') : [],
      images: this.productForm.images ? this.productForm.images.split(',') : [this.productForm.img],
      description: this.productForm.description || 'A premium custom crafted backpack.',
      specifications: this.productForm.specifications ? this.productForm.specifications.split(',') : [],
      features: this.productForm.features ? this.productForm.features.split(',') : []
    };

    if (this.editingProductId) {
      this.productService.updateProduct(this.editingProductId, data).subscribe({
        next: () => {
          alert('Product updated successfully!');
          this.loadProducts();
          this.closeProductForm();
        },
        error: (err) => alert('Error updating product: ' + (err.error?.error || err.message))
      });
    } else {
      this.productService.createProduct(data).subscribe({
        next: () => {
          alert('Product created successfully!');
          this.loadProducts();
          this.closeProductForm();
        },
        error: (err) => alert('Error creating product: ' + (err.error?.error || err.message))
      });
    }
  }

  deleteProduct(id: number) {
    if (confirm('Are you sure you want to permanently delete this product from the inventory catalog? This action cannot be undone.')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          alert('Product deleted successfully.');
          this.loadProducts();
        },
        error: (err) => alert('Error deleting product: ' + (err.error?.error || err.message))
      });
    }
  }

  // Admin Order Fulfillment
  loadAdminOrders() {
    this.orderService.getAllOrdersAdmin().subscribe({
      next: (orders) => this.adminOrders = orders,
      error: (err) => console.error('Error fetching admin orders list:', err)
    });
  }

  updateOrderStatus(orderId: string, nextStatus: string) {
    this.orderService.updateOrderStatusAdmin(orderId, nextStatus).subscribe({
      next: () => {
        alert('Order status successfully updated to ' + nextStatus + '.');
        this.loadAdminOrders();
      },
      error: (err) => alert('Error updating order status: ' + (err.error?.error || err.message))
    });
  }

  statusSelectClass(status: string) {
    const map: Record<string, string> = {
      delivered: 'bg-green-50 text-green-700 border-green-200',
      shipped: 'bg-blue-50 text-blue-700 border-blue-200',
      processing: 'bg-amber-50 text-amber-700 border-amber-200',
      cancelled: 'bg-red-50 text-red-700 border-red-200',
    };
    return map[status.toLowerCase()] || 'bg-gray-50 text-gray-700 border-gray-200';
  }

  // Admin Users Directory
  loadAdminUsers() {
    this.orderService.getAllUsersAdmin().subscribe({
      next: (users) => this.adminUsers = users,
      error: (err) => console.error('Error fetching admin users list:', err)
    });
  }

  toggleUserRole(user: any) {
    const nextRole = user.role === 'admin' ? 'user' : 'admin';
    const message = `Are you sure you want to change the security privileges of ${user.name} to ${nextRole === 'admin' ? 'Administrator' : 'Customer'}?`;
    if (confirm(message)) {
      this.orderService.updateUserRoleAdmin(user.id, nextRole).subscribe({
        next: () => {
          alert('User role updated successfully.');
          this.loadAdminUsers();
        },
        error: (err) => alert('Error toggling user role: ' + (err.error?.error || err.message))
      });
    }
  }

  // Shared Helper methods
  setTab(tab: Tab) { this.activeTab.set(tab); }

  setAdminSubTab(sub: string) {
    this.activeAdminSubTab = sub;
  }

  formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  loadAddresses() {
    this.loadingAddresses = true;
    this.addressService.getAddresses().subscribe({
      next: (data) => {
        this.addresses = data;
        const addressTab = this.baseTabs.find(t => t.id === 'address');
        if (addressTab) addressTab.badge = this.addresses.length.toString();
        this.stats[1].value = this.addresses.length.toString();
        this.loadingAddresses = false;
      },
      error: (err) => {
        this.loadingAddresses = false;
        console.error('Error loading addresses:', err);
      }
    });
  }

  openAddAddress() {
    this.editingAddressId = null;
    this.newAddress = { label: 'Home', street: '', city: '', state: '', zip: '', country: 'India', default: false };
    this.showAddressForm = true;
  }

  openEditAddress(addr: Address) {
    this.editingAddressId = addr.id;
    this.newAddress = {
      label: addr.label,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      zip: addr.zip,
      country: addr.country,
      default: addr.default
    };
    this.showAddressForm = true;
  }

  saveProfile() {
    const fullName = `${this.profile.firstName} ${this.profile.lastName}`;
    this.authService.updateProfile(fullName, this.profile.phone, this.profile.dob).subscribe({
      next: (res) => {
        alert('Profile updated successfully!');
        this.editingProfile = false;
      },
      error: (err) => {
        alert(err.error?.error || 'An error occurred while updating your profile.');
      }
    });
  }

  saveAddress() {
    if (!this.newAddress.street || !this.newAddress.city || !this.newAddress.state || !this.newAddress.zip || !this.newAddress.country) {
      alert('Please fill out all address fields.');
      return;
    }

    if (this.editingAddressId) {
      this.addressService.updateAddress(this.editingAddressId, this.newAddress).subscribe({
        next: () => {
          alert('Address updated successfully!');
          this.loadAddresses();
          this.showAddressForm = false;
          this.editingAddressId = null;
        },
        error: (err) => alert(err.error?.error || 'An error occurred while updating the address.')
      });
    } else {
      this.addressService.createAddress(this.newAddress).subscribe({
        next: () => {
          alert('Address saved successfully!');
          this.loadAddresses();
          this.showAddressForm = false;
        },
        error: (err) => alert(err.error?.error || 'An error occurred while creating the address.')
      });
    }
  }

  removeAddress(id: string) {
    if (confirm('Are you sure you want to remove this address?')) {
      this.addressService.deleteAddress(id).subscribe({
        next: () => {
          alert('Address removed successfully.');
          this.loadAddresses();
        },
        error: (err) => alert(err.error?.error || 'An error occurred while removing the address.')
      });
    }
  }

  toggleNotification(n: any) {
    n.enabled = !n.enabled;
    const body = {
      orderUpdates: this.notificationSettings[0].enabled,
      promotions: this.notificationSettings[1].enabled,
      restocks: this.notificationSettings[2].enabled,
      newsletter: this.notificationSettings[3].enabled,
    };
    this.authService.updateNotifications(body).subscribe({
      next: (res) => {
        // Success
      },
      error: (err) => {
        console.error('Error updating notification preferences:', err);
        n.enabled = !n.enabled; // revert
      }
    });
  }

  changePassword() {
    if (!this.passwordForm.currentPassword || !this.passwordForm.newPassword || !this.passwordForm.confirmPassword) {
      alert('Please fill out all password fields.');
      return;
    }
    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      alert('New password and confirm password do not match.');
      return;
    }

    this.authService.changePassword(this.passwordForm.currentPassword, this.passwordForm.newPassword).subscribe({
      next: (res) => {
        alert('Password updated successfully!');
        this.passwordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };
      },
      error: (err) => {
        alert(err.error?.error || 'An error occurred while changing your password.');
      }
    });
  }

  statusClass(status: string) {
    const map: Record<string, string> = {
      Delivered: 'bg-green-50 text-green-700',
      Shipped: 'bg-blue-50 text-blue-700',
      Processing: 'bg-amber-50 text-amber-700',
      Cancelled: 'bg-red-50 text-red-600',
    };
    return map[status] || 'bg-gray-50 text-gray-700';
  }

  signOut() {
    this.authService.logout();
  }
}
