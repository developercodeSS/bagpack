import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-8 animate-[fadeIn_0.3s_ease-out]">
      <!-- Greeting and header card -->
      <div class="bg-brand-green text-white p-8 rounded-2xl relative overflow-hidden border border-brand-green-dark">
        <div class="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-brand-gold/10 blur-xl"></div>
        <div class="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-white/5 blur-xl"></div>
        <div class="relative z-10 max-w-xl">
          <span class="text-brand-gold font-bold text-[11px] uppercase tracking-[0.2em]">Administrative Workspace</span>
          <h1 class="font-display text-[32px] tracking-wide mt-2 mb-3">WELCOME TO YOUR DASHBOARD</h1>
          <p class="font-sans text-[14.5px] text-white/80 leading-relaxed">
            Manage your store's inventory, process member orders, promote users, and track sales data. 
            Use the administrative sidebar to access different systems or view reports.
          </p>
        </div>
      </div>

      <!-- Quick action cards -->
      <div>
        <h3 class="font-sans text-[15px] font-bold text-brand-green uppercase tracking-wider mb-5">Quick Actions</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <!-- Card 1 -->
          <div class="bg-white border border-brand-border/60 rounded-xl p-6 hover:shadow-[0_8px_20px_rgba(28,56,41,0.04)] hover:-translate-y-0.5 transition-all duration-250 flex flex-col group">
            <div class="w-10 h-10 rounded-lg bg-brand-green/5 text-brand-green flex items-center justify-center mb-4 group-hover:bg-brand-green group-hover:text-white transition-colors duration-250">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </div>
            <h4 class="font-sans text-[15px] font-bold text-[#111] mb-1.5">Manage Products</h4>
            <p class="font-sans text-[13px] text-[#777] mb-6 flex-1">
              Add new backpack designs, edit descriptions, change inventory counts, and upload images.
            </p>
            <a routerLink="/admin/products" class="font-sans text-[13px] text-brand-green font-semibold no-underline hover:underline inline-flex items-center gap-1.5 mt-auto">
              Open Products List
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
            </a>
          </div>

          <!-- Card 2 -->
          <div class="bg-white border border-brand-border/60 rounded-xl p-6 hover:shadow-[0_8px_20px_rgba(28,56,41,0.04)] hover:-translate-y-0.5 transition-all duration-250 flex flex-col group">
            <div class="w-10 h-10 rounded-lg bg-brand-green/5 text-brand-green flex items-center justify-center mb-4 group-hover:bg-brand-green group-hover:text-white transition-colors duration-250">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
            </div>
            <h4 class="font-sans text-[15px] font-bold text-[#111] mb-1.5">Fulfill Orders</h4>
            <p class="font-sans text-[13px] text-[#777] mb-6 flex-1">
              Review recent checkouts, update delivery states, and view transaction records.
            </p>
            <a routerLink="/admin/orders" class="font-sans text-[13px] text-brand-green font-semibold no-underline hover:underline inline-flex items-center gap-1.5 mt-auto">
              Process Orders
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
            </a>
          </div>

          <!-- Card 3 -->
          <div class="bg-white border border-brand-border/60 rounded-xl p-6 hover:shadow-[0_8px_20px_rgba(28,56,41,0.04)] hover:-translate-y-0.5 transition-all duration-250 flex flex-col group">
            <div class="w-10 h-10 rounded-lg bg-brand-green/5 text-brand-green flex items-center justify-center mb-4 group-hover:bg-brand-green group-hover:text-white transition-colors duration-250">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <h4 class="font-sans text-[15px] font-bold text-[#111] mb-1.5">Member Directory</h4>
            <p class="font-sans text-[13px] text-[#777] mb-6 flex-1">
              View registered users, analyze member roles, and promote members to administrative privileges.
            </p>
            <a routerLink="/admin/users" class="font-sans text-[13px] text-brand-green font-semibold no-underline hover:underline inline-flex items-center gap-1.5 mt-auto">
              Open Members List
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class AdminDashboardComponent {}
