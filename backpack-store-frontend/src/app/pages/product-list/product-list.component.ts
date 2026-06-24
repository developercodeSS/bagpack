import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../shared/services/product.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [NgFor, NgIf, RouterLink, FormsModule],
  template: `
    <!-- Page Header -->
    <div class="bg-white border-b border-brand-border py-6 md:py-8">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 flex items-end justify-between gap-4 flex-wrap">
        <div>
          <nav class="flex items-center gap-[7px] mb-2">
            <a routerLink="/home" class="text-[12.5px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Home</a>
            <span class="text-[13px] text-[#ccc]">›</span>
            <span class="text-[12.5px] text-[#555]">Backpacks</span>
          </nav>
          <h1 class="font-display text-[32px] md:text-[40px] text-[#111] tracking-[0.05em] mb-1 font-bold">BACKPACKS</h1>
          <p class="text-[13px] text-[#888]">
            {{ loadingProducts ? 'Searching catalog...' : filteredProducts.length + ' products found' }}
          </p>
        </div>

        <div class="flex items-center gap-2.5 flex-wrap">
          <!-- Elegant Real-time Search input -->
          <div class="relative max-w-xs w-full sm:w-[220px]">
            <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </span>
            <input type="text" [(ngModel)]="searchQuery" (input)="onSearchChange()" placeholder="Search backpacks..."
                   class="pl-9 pr-4 py-[9px] w-full border-[1.5px] border-brand-border rounded-lg font-sans text-[13px] focus:outline-none focus:border-brand-green transition-colors duration-200 bg-brand-cream/30">
          </div>

          <!-- Mobile filter toggle -->
          <button (click)="toggleFilters()"
                  class="md:hidden flex items-center gap-2 border-[1.5px] border-brand-border bg-white text-[#555] py-[9px] px-4 rounded-lg font-sans text-[13px] cursor-pointer transition-colors duration-200 hover:border-brand-green hover:text-brand-green">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
            </svg>
            Filters
          </button>

          <label class="text-[13px] text-[#666] hidden sm:inline">Sort by</label>
          <select [(ngModel)]="sortBy" (change)="sort()"
                  class="border-[1.5px] border-brand-border bg-white text-[#111] py-[9px] pl-[14px] pr-8 rounded-lg font-sans text-[13px] cursor-pointer appearance-none
                         bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23666%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22M6%209l6%206%206-6%22%2F%3E%3C%2Fsvg%3E')]
                         bg-no-repeat bg-[right_12px_center]">
            <option value="popular">Most Popular</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Mobile Filter Drawer -->
    <div *ngIf="filtersOpen"
         class="md:hidden fixed inset-0 z-50 flex"
         (click)="closeFilters()">
      <div class="absolute inset-0 bg-black/40"></div>
      <div class="relative ml-auto w-[300px] h-full bg-[#f9f7f4] overflow-y-auto shadow-2xl flex flex-col"
           (click)="$event.stopPropagation()">

        <!-- Drawer header -->
        <div class="bg-brand-green px-5 py-4 flex items-center justify-between shrink-0">
          <div class="flex items-center gap-2.5">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
            </svg>
            <span class="font-display text-[22px] tracking-[0.08em] text-white leading-none">FILTERS</span>
            <span *ngIf="activeChips.length > 0"
                  class="bg-brand-gold text-white text-[11px] font-bold w-[20px] h-[20px] rounded-full flex items-center justify-center ml-1">
              {{activeChips.length}}
            </span>
          </div>
          <button (click)="closeFilters()"
                  class="w-8 h-8 flex items-center justify-center rounded-full bg-white/15 border-0 cursor-pointer text-white hover:bg-white/25 transition-colors duration-150">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <!-- Scrollable filter body -->
        <div class="flex-1 overflow-y-auto divide-y divide-[#ede8e0]">

          <!-- Categories -->
          <div class="p-5 bg-white">
            <div class="flex items-center gap-2 mb-3">
              <div class="w-6 h-6 rounded-md bg-brand-tint flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="2" stroke-linecap="round">
                  <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                </svg>
              </div>
              <h3 class="text-[11.5px] font-bold text-[#111] uppercase tracking-[0.1em]">Category</h3>
            </div>
            <div class="flex flex-col gap-[3px]">
              <button *ngFor="let cat of categoryFilters"
                      (click)="filterByCategory(cat.value)"
                      class="flex items-center gap-2.5 w-full text-left border-0 cursor-pointer font-sans text-[13px] px-3 py-[8px] rounded-[10px] transition-all duration-200"
                      [style.background]="activeCategory === cat.value ? '#eaf2ec' : 'transparent'"
                      [style.color]="activeCategory === cat.value ? '#1c3829' : '#555'">
                <span class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-200"
                      [style.background]="activeCategory === cat.value ? '#1c3829' : '#f5f0e8'">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                       [attr.stroke]="activeCategory === cat.value ? 'white' : '#888'"
                       stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path [attr.d]="cat.icon"/>
                  </svg>
                </span>
                <span class="flex-1 font-sans text-[13px]" [style.font-weight]="activeCategory === cat.value ? '600' : '400'">{{cat.label}}</span>
                <span class="text-[10px] px-[7px] py-0.5 rounded-[8px] font-medium"
                      [style.background]="activeCategory === cat.value ? '#1c3829' : '#f0ebe4'"
                      [style.color]="activeCategory === cat.value ? 'white' : '#aaa'">{{cat.count}}</span>
              </button>
            </div>
          </div>

          <!-- Price Range -->
          <div class="p-5 bg-white">
            <div class="flex items-center gap-2 mb-3">
              <div class="w-6 h-6 rounded-md bg-brand-tint flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="2" stroke-linecap="round">
                  <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
                </svg>
              </div>
              <h3 class="text-[11.5px] font-bold text-[#111] uppercase tracking-[0.1em]">Price Range</h3>
            </div>
            <div class="flex items-center justify-between mb-4">
              <div class="bg-brand-green text-white text-[12px] font-bold px-3 py-1.5 rounded-lg font-sans">\${{minPrice}}</div>
              <div class="flex-1 mx-2 h-[1px] bg-brand-border"></div>
              <div class="bg-brand-green text-white text-[12px] font-bold px-3 py-1.5 rounded-lg font-sans">\${{maxPrice}}</div>
            </div>
            <div class="flex flex-col gap-3">
              <div>
                <div class="flex justify-between mb-1.5">
                  <span class="text-[11px] text-[#aaa] font-sans">Min</span>
                  <span class="text-[11px] font-semibold text-brand-green font-sans">\${{minPrice}}</span>
                </div>
                <input type="range" [(ngModel)]="minPrice" [min]="priceMin" [max]="maxPrice - 10" step="10"
                       (input)="onPriceChange()"
                       class="w-full h-[4px] appearance-none bg-brand-border rounded-full cursor-pointer accent-brand-green">
              </div>
              <div>
                <div class="flex justify-between mb-1.5">
                  <span class="text-[11px] text-[#aaa] font-sans">Max</span>
                  <span class="text-[11px] font-semibold text-brand-green font-sans">\${{maxPrice}}</span>
                </div>
                <input type="range" [(ngModel)]="maxPrice" [min]="minPrice + 10" [max]="priceMax" step="10"
                       (input)="onPriceChange()"
                       class="w-full h-[4px] appearance-none bg-brand-border rounded-full cursor-pointer accent-brand-green">
              </div>
            </div>
          </div>

          <!-- Colors -->
          <div class="p-5 bg-white">
            <div class="flex items-center gap-2 mb-3">
              <div class="w-6 h-6 rounded-md bg-brand-tint flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="2" stroke-linecap="round">
                  <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
                </svg>
              </div>
              <h3 class="text-[11.5px] font-bold text-[#111] uppercase tracking-[0.1em]">Color</h3>
            </div>
            <div class="grid grid-cols-3 gap-2">
              <button *ngFor="let c of colorFilters"
                      (click)="filterByColor(c.value)"
                      class="flex flex-col items-center gap-1.5 border-0 bg-transparent cursor-pointer p-1 rounded-xl transition-all duration-200"
                      [style.background]="activeColor === c.value ? '#eaf2ec' : 'transparent'">
                <span class="w-9 h-9 rounded-xl border-2 transition-all duration-200"
                      [style.background-color]="c.hex"
                      [style.border-color]="activeColor === c.value ? '#1c3829' : 'transparent'"
                      [style.box-shadow]="activeColor === c.value ? '0 0 0 2px #1c3829' : 'none'">
                </span>
                <span class="text-[10px] font-sans leading-none"
                      [style.color]="activeColor === c.value ? '#1c3829' : '#aaa'"
                      [style.font-weight]="activeColor === c.value ? '600' : '400'">{{c.label}}</span>
              </button>
            </div>
          </div>

          <!-- Rating -->
          <div class="p-5 bg-white">
            <div class="flex items-center gap-2 mb-3">
              <div class="w-6 h-6 rounded-md bg-brand-tint flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="#1c3829" stroke="#1c3829" stroke-width="1">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </div>
              <h3 class="text-[11.5px] font-bold text-[#111] uppercase tracking-[0.1em]">Rating</h3>
            </div>
            <div class="flex flex-col gap-2">
              <button *ngFor="let r of [5,4,3]"
                      (click)="filterByRating(r)"
                      class="flex items-center gap-2.5 border-0 cursor-pointer px-3 py-[9px] rounded-[10px] transition-all duration-200 w-full text-left"
                      [style.background]="minRating === r ? '#eaf2ec' : 'transparent'">
                <div class="flex items-center gap-[2px]">
                  <span *ngFor="let s of [1,2,3,4,5]" class="text-[15px] leading-none"
                        [style.color]="s <= r ? '#d4a853' : '#e0dbd4'">★</span>
                </div>
                <span class="text-[12px] font-sans flex-1"
                      [style.color]="minRating === r ? '#1c3829' : '#888'"
                      [style.font-weight]="minRating === r ? '600' : '400'">&amp; up</span>
                <span *ngIf="minRating === r"
                      class="w-5 h-5 rounded-full bg-brand-green flex items-center justify-center shrink-0">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round">
                    <path d="M20 6L9 17l-5-5"/>
                  </svg>
                </span>
              </button>
            </div>
          </div>

        </div>

        <!-- Sticky clear button at bottom -->
        <div class="shrink-0 p-4 bg-white border-t border-[#ede8e0]">
          <button (click)="clearFilters(); closeFilters()"
                  class="w-full py-[11px] bg-brand-green text-white font-sans text-[13px] font-semibold rounded-[10px] cursor-pointer border-0 transition-all duration-200 hover:bg-brand-green-dark flex items-center justify-center gap-2">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>
            </svg>
            Clear All Filters
          </button>
        </div>

      </div>
    </div>

    <!-- Layout -->
    <div class="py-6 md:py-9 pb-16 md:pb-20">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 flex flex-col md:grid md:grid-cols-[256px_1fr] gap-6 md:gap-9 items-start">

        <!-- Sidebar (desktop only) -->
        <aside class="hidden md:block sticky top-[88px] w-full shrink-0">

          <!-- Branded header -->
          <div class="bg-brand-green rounded-t-[18px] px-5 py-[14px] flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
              </svg>
              <span class="font-display text-[22px] tracking-[0.08em] text-white leading-none">FILTERS</span>
            </div>
            <span *ngIf="activeChips.length > 0"
                  class="bg-brand-gold text-white text-[11px] font-bold w-[22px] h-[22px] rounded-full flex items-center justify-center shadow-md">
              {{activeChips.length}}
            </span>
          </div>

          <!-- Body -->
          <div class="bg-white border-l border-r border-b border-brand-border rounded-b-[18px] overflow-hidden divide-y divide-[#f0ebe4]">

            <!-- Categories -->
            <div class="p-5">
              <div class="flex items-center gap-2 mb-3">
                <div class="w-6 h-6 rounded-md bg-brand-tint flex items-center justify-center">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="2" stroke-linecap="round">
                    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                  </svg>
                </div>
                <h3 class="text-[12px] font-bold text-[#111] uppercase tracking-[0.1em]">Category</h3>
              </div>
              <div class="flex flex-col gap-[3px]">
                <button *ngFor="let cat of categoryFilters"
                        (click)="filterByCategory(cat.value)"
                        class="flex items-center gap-2.5 w-full text-left border-0 cursor-pointer font-sans text-[13px] px-3 py-[8px] rounded-[10px] transition-all duration-200 group"
                        [style.background]="activeCategory === cat.value ? '#eaf2ec' : 'transparent'"
                        [style.color]="activeCategory === cat.value ? '#1c3829' : '#555'">
                  <span class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-200"
                        [style.background]="activeCategory === cat.value ? '#1c3829' : '#f5f0e8'">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                         [attr.stroke]="activeCategory === cat.value ? 'white' : '#888'"
                         stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path [attr.d]="cat.icon"/>
                    </svg>
                  </span>
                  <span class="flex-1 font-sans text-[13px]" [style.font-weight]="activeCategory === cat.value ? '600' : '400'">{{cat.label}}</span>
                  <span class="text-[10.5px] px-[7px] py-0.5 rounded-[8px] font-medium transition-colors duration-200"
                        [style.background]="activeCategory === cat.value ? '#1c3829' : '#f0ebe4'"
                        [style.color]="activeCategory === cat.value ? 'white' : '#aaa'">{{cat.count}}</span>
                </button>
              </div>
            </div>

            <!-- Price Range -->
            <div class="p-5">
              <div class="flex items-center gap-2 mb-4">
                <div class="w-6 h-6 rounded-md bg-brand-tint flex items-center justify-center">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="2" stroke-linecap="round">
                    <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
                  </svg>
                </div>
                <h3 class="text-[12px] font-bold text-[#111] uppercase tracking-[0.1em]">Price Range</h3>
              </div>
              <!-- Price bubble display -->
              <div class="flex items-center justify-between mb-4">
                <div class="bg-brand-green text-white text-[12px] font-bold px-3 py-1.5 rounded-lg font-sans">\${{minPrice}}</div>
                <div class="flex-1 mx-2 h-[1px] bg-brand-border"></div>
                <div class="bg-brand-green text-white text-[12px] font-bold px-3 py-1.5 rounded-lg font-sans">\${{maxPrice}}</div>
              </div>
              <div class="flex flex-col gap-3">
                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <span class="text-[11px] text-[#aaa] font-sans">Min price</span>
                    <span class="text-[11px] font-semibold text-brand-green font-sans">\${{minPrice}}</span>
                  </div>
                  <input type="range" [(ngModel)]="minPrice" [min]="priceMin" [max]="maxPrice - 10" step="10"
                         (input)="onPriceChange()"
                         class="w-full h-[4px] appearance-none bg-brand-border rounded-full cursor-pointer accent-brand-green">
                </div>
                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <span class="text-[11px] text-[#aaa] font-sans">Max price</span>
                    <span class="text-[11px] font-semibold text-brand-green font-sans">\${{maxPrice}}</span>
                  </div>
                  <input type="range" [(ngModel)]="maxPrice" [min]="minPrice + 10" [max]="priceMax" step="10"
                         (input)="onPriceChange()"
                         class="w-full h-[4px] appearance-none bg-brand-border rounded-full cursor-pointer accent-brand-green">
                </div>
              </div>
            </div>

            <!-- Colors -->
            <div class="p-5">
              <div class="flex items-center gap-2 mb-4">
                <div class="w-6 h-6 rounded-md bg-brand-tint flex items-center justify-center">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="2" stroke-linecap="round">
                    <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
                  </svg>
                </div>
                <h3 class="text-[12px] font-bold text-[#111] uppercase tracking-[0.1em]">Color</h3>
              </div>
              <div class="grid grid-cols-3 gap-2">
                <button *ngFor="let c of colorFilters"
                        (click)="filterByColor(c.value)"
                        class="flex flex-col items-center gap-1.5 border-0 bg-transparent cursor-pointer group p-1 rounded-xl transition-all duration-200"
                        [style.background]="activeColor === c.value ? '#eaf2ec' : 'transparent'">
                  <span class="w-9 h-9 rounded-xl border-2 transition-all duration-200 group-hover:scale-105"
                        [style.background-color]="c.hex"
                        [style.border-color]="activeColor === c.value ? '#1c3829' : 'transparent'"
                        [style.box-shadow]="activeColor === c.value ? '0 0 0 2px #1c3829' : 'none'">
                  </span>
                  <span class="text-[10px] font-sans leading-none transition-colors duration-200"
                        [style.color]="activeColor === c.value ? '#1c3829' : '#aaa'"
                        [style.font-weight]="activeColor === c.value ? '600' : '400'">{{c.label}}</span>
                </button>
              </div>
            </div>

            <!-- Rating -->
            <div class="p-5">
              <div class="flex items-center gap-2 mb-3">
                <div class="w-6 h-6 rounded-md bg-brand-tint flex items-center justify-center">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="#1c3829" stroke="#1c3829" stroke-width="1">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                </div>
                <h3 class="text-[12px] font-bold text-[#111] uppercase tracking-[0.1em]">Rating</h3>
              </div>
              <div class="flex flex-col gap-2">
                <button *ngFor="let r of [5,4,3]"
                        (click)="filterByRating(r)"
                        class="flex items-center gap-2.5 border-0 cursor-pointer px-3 py-[9px] rounded-[10px] transition-all duration-200 w-full text-left group"
                        [style.background]="minRating === r ? '#eaf2ec' : 'transparent'">
                  <!-- Stars -->
                  <div class="flex items-center gap-[2px]">
                    <span *ngFor="let s of [1,2,3,4,5]" class="text-[15px] leading-none transition-colors duration-150"
                          [style.color]="s <= r ? '#d4a853' : '#e0dbd4'">★</span>
                  </div>
                  <span class="text-[12px] font-sans flex-1"
                        [style.color]="minRating === r ? '#1c3829' : '#888'"
                        [style.font-weight]="minRating === r ? '600' : '400'">&amp; up</span>
                  <!-- Active check -->
                  <span *ngIf="minRating === r"
                        class="w-5 h-5 rounded-full bg-brand-green flex items-center justify-center shrink-0">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round">
                      <path d="M20 6L9 17l-5-5"/>
                    </svg>
                  </span>
                </button>
              </div>
            </div>

            <!-- Clear button -->
            <div class="p-5">
              <button (click)="clearFilters()"
                      class="w-full py-[11px] bg-brand-green text-white font-sans text-[13px] font-semibold rounded-[10px] cursor-pointer border-0 transition-all duration-200 hover:bg-brand-green-dark flex items-center justify-center gap-2">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                  <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>
                </svg>
                Clear All Filters
              </button>
            </div>

          </div>
        </aside>

        <!-- Product Grid -->
        <main class="w-full flex-1">
          <!-- Active Filter Chips -->
          <div *ngIf="activeChips.length > 0" class="flex gap-2 mb-[18px] flex-wrap">
            <span *ngFor="let chip of activeChips" class="bg-brand-tint text-brand-green text-[12.5px] font-medium px-3 py-1.5 rounded-[20px] flex items-center gap-1.5 shadow-sm">
              {{chip}}
              <button (click)="removeChip(chip)" class="bg-transparent border-0 cursor-pointer text-brand-green text-[16px] font-bold leading-none p-0 transition-opacity duration-200 hover:opacity-75">×</button>
            </span>
          </div>

          <!-- Skeletons while loading -->
          <div *ngIf="loadingProducts" class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-[18px] mb-8 md:mb-10 animate-pulse">
            <div *ngFor="let dummy of [1, 2, 3, 4, 5, 6]" class="bg-white rounded-[16px] md:rounded-[18px] overflow-hidden border border-brand-border p-0">
              <div class="h-[160px] sm:h-[180px] md:h-[210px] bg-brand-border/40 w-full"></div>
              <div class="px-3 md:px-4 pt-3 pb-3.5 md:pb-[18px]">
                <div class="h-4 bg-brand-border/40 rounded w-3/4 mb-3"></div>
                <div class="h-3 bg-brand-border/30 rounded w-1/2 mb-4"></div>
                <div class="flex justify-between items-center">
                  <div class="h-4 bg-brand-border/40 rounded w-16"></div>
                  <div class="h-2.5 bg-brand-border/30 rounded w-8"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div *ngIf="!loadingProducts && filteredProducts.length === 0" class="py-16 text-center bg-white border border-brand-border rounded-[18px] p-8 shadow-sm w-full mb-8">
            <div class="w-16 h-16 rounded-full bg-brand-cream-dark flex items-center justify-center mx-auto mb-4 animate-bounce">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M8 15h8M9 9h.01M15 9h.01"/></svg>
            </div>
            <h3 class="font-display text-[20px] font-bold text-[#1a1a1a] mb-2 tracking-wide uppercase">No Backpacks Found</h3>
            <p class="font-sans text-[13.5px] text-[#888] max-w-sm mx-auto mb-6">We couldn't find any backpacks matching your selected filters. Try adjusting your search query, price ranges, or color filters!</p>
            <button (click)="clearFilters()" class="px-5 py-2.5 bg-brand-green text-white font-sans text-[13.5px] font-semibold rounded-lg hover:bg-brand-green-dark transition-colors duration-200">
              Reset All Filters
            </button>
          </div>

          <!-- Actual Product List -->
          <div *ngIf="!loadingProducts && paginatedProducts.length > 0" class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-[18px] mb-8 md:mb-10">
            <div *ngFor="let p of paginatedProducts"
                 [routerLink]="['/product']"
                 [queryParams]="{ id: p.id }"
                 class="bg-white rounded-[16px] md:rounded-[18px] overflow-hidden border border-brand-border cursor-pointer transition-all duration-200 hover:-translate-y-1.5 hover:shadow-[0_14px_36px_rgba(0,0,0,0.09)] group">
              <div class="relative h-[160px] sm:h-[180px] md:h-[210px] overflow-hidden bg-brand-cream/20">
                <img class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" [src]="p.img" [alt]="p.name">
                <span class="absolute top-2 left-2 md:top-3 md:left-3 bg-white/92 border border-brand-border/40 text-[10px] md:text-[10.5px] font-bold text-brand-green px-2.5 py-1 rounded-full tracking-[0.03em] uppercase">
                  {{p.category}}
                </span>
                <div class="absolute bottom-0 left-0 right-0 bg-brand-green/95 text-white text-center py-2.5 md:py-3 text-[12px] md:text-[13px] font-semibold font-sans translate-y-full transition-transform duration-200 group-hover:translate-y-0 uppercase tracking-wider">
                  View Product
                </div>
              </div>
              <div class="px-3 md:px-4 pt-3 pb-3.5 md:pb-[18px]">
                <p class="text-[12.5px] md:text-[13.5px] font-semibold text-[#1a1a1a] mb-[5px] md:mb-[7px] line-clamp-2">{{p.name}}</p>
                <div class="flex items-center gap-px mb-2 md:mb-2.5">
                  <span *ngFor="let s of [1,2,3,4,5]" class="text-[11px] md:text-[12px] leading-none" [style.color]="s <= p.rating ? '#d4a853' : '#e0dbd4'">★</span>
                  <span class="text-[10px] md:text-[11px] text-[#aaa] ml-1">({{p.reviews || '0'}})</span>
                </div>
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-[5px] md:gap-[7px]">
                    <span class="text-[11px] md:text-[12px] text-[#bbb] line-through">\${{p.original}}</span>
                    <span class="text-[14px] md:text-[15px] font-bold text-[#1a1a1a]">\${{p.price}}</span>
                  </div>
                  <div class="flex gap-1" *ngIf="p.dots && p.dots.length > 0">
                    <span *ngFor="let d of p.dots" class="w-[8px] h-[8px] md:w-[9px] md:h-[9px] rounded-full border border-brand-border/30" [style.background-color]="d"></span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div *ngIf="!loadingProducts && totalPages > 1" class="flex items-center justify-center gap-1.5 flex-wrap">
            <button *ngFor="let p of pageNumbers"
                    (click)="setPage(p)"
                    class="w-[36px] h-[36px] md:w-[38px] md:h-[38px] border-[1.5px] rounded-lg font-sans text-[13px] font-semibold cursor-pointer flex items-center justify-center transition-all duration-200"
                    [class.bg-brand-green]="currentPage === p"
                    [class.border-brand-green]="currentPage === p"
                    [class.text-white]="currentPage === p"
                    [class.bg-white]="currentPage !== p"
                    [class.border-brand-border]="currentPage !== p"
                    [class.text-[#555]]="currentPage !== p"
                    [class.hover:border-brand-green]="currentPage !== p"
                    [class.hover:text-brand-green]="currentPage !== p">
              {{ p }}
            </button>
            <button *ngIf="currentPage < totalPages"
                    (click)="setPage(currentPage + 1)"
                    class="bg-brand-green text-white border-0 px-4 md:px-5 h-[36px] md:h-[38px] rounded-lg font-sans text-[13px] font-semibold cursor-pointer transition-colors duration-200 hover:bg-brand-green-dark">
              Next &rarr;
            </button>
          </div>
        </main>

      </div>
    </div>
  `,
})
export class ProductListComponent implements OnInit {
  sortBy = 'popular';
  activeCategory = 'all';
  activeColor = '';
  minRating = 0;
  minPrice = 80;
  maxPrice = 280;
  priceMin = 80;
  priceMax = 280;
  activeChips: string[] = [];
  filtersOpen = false;
  searchQuery = '';
  loadingProducts = true;

  // Pagination states
  currentPage = 1;
  readonly pageSize = 9;

  toggleFilters() { this.filtersOpen = !this.filtersOpen; }
  closeFilters()  { this.filtersOpen = false; }

  categoryFilters = [
    { label: 'All Backpacks',   value: 'all',    count: 0, icon: 'M4 6h16M4 10h16M4 14h16M4 18h7' },
    { label: 'Travel & Hiking', value: 'travel', count: 0, icon: 'M3 17l4-8 4 4 3-4 4 8M12 3v2M5.5 6.5l1 1M18.5 6.5l-1 1M21 17H3' },
    { label: 'Daily Carry',     value: 'daily',  count: 0, icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
    { label: 'Work & Laptop',   value: 'work',   count: 0, icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
    { label: 'Sport & Gym',     value: 'sport',  count: 0, icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
  ];

  colorFilters = [
    { label: 'Blue',   value: 'blue',   hex: '#7ba3be' },
    { label: 'Purple', value: 'purple', hex: '#7b5ea8' },
    { label: 'Dark',   value: 'dark',   hex: '#374151' },
    { label: 'Green',  value: 'green',  hex: '#4a8c6b' },
    { label: 'Tan',    value: 'tan',    hex: '#8c7a5e' },
    { label: 'Navy',   value: 'navy',   hex: '#5b7fa8' },
  ];

  allProducts: Product[] = [];
  filteredProducts: Product[] = [];

  get totalPages(): number {
    return Math.ceil(this.filteredProducts.length / this.pageSize) || 1;
  }

  get paginatedProducts(): Product[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredProducts.slice(start, start + this.pageSize);
  }

  get pageNumbers(): number[] {
    const list: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      list.push(i);
    }
    return list;
  }

  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }

  filterByCategory(val: string) { 
    this.activeCategory = val; 
    this.currentPage = 1;
    this.applyFilters(); 
  }

  filterByColor(val: string) {
    this.activeColor = this.activeColor === val ? '' : val;
    this.currentPage = 1;
    this.applyFilters();
  }

  filterByRating(r: number) {
    this.minRating = this.minRating === r ? 0 : r;
    this.currentPage = 1;
    this.applyFilters();
  }

  onPriceChange() { 
    this.currentPage = 1;
    this.applyFilters(); 
  }

  onSearchChange() {
    this.currentPage = 1;
    this.applyFilters();
  }

  updateCategoryCounts() {
    this.categoryFilters.forEach(cat => {
      if (cat.value === 'all') {
        cat.count = this.allProducts.length;
      } else {
        cat.count = this.allProducts.filter(p => p.category.toLowerCase() === cat.value.toLowerCase()).length;
      }
    });
  }

  applyFilters() {
    this.filteredProducts = this.allProducts.filter(p => {
      if (this.activeCategory !== 'all' && p.category.toLowerCase() !== this.activeCategory.toLowerCase()) return false;
      if (this.activeColor && p.color.toLowerCase() !== this.activeColor.toLowerCase()) return false;
      if (p.price < this.minPrice || p.price > this.maxPrice) return false;
      if (this.minRating > 0 && p.rating < this.minRating) return false;
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(query);
        const matchesDesc = p.description ? p.description.toLowerCase().includes(query) : false;
        if (!matchesName && !matchesDesc) return false;
      }
      return true;
    });

    this.activeChips = [];
    if (this.activeCategory !== 'all') {
      const catLabel = this.categoryFilters.find(c => c.value === this.activeCategory)?.label;
      if (catLabel) this.activeChips.push(catLabel);
    }
    if (this.activeColor) {
      const colorLabel = this.colorFilters.find(c => c.value === this.activeColor)?.label;
      if (colorLabel) this.activeChips.push(colorLabel);
    }
    if (this.minRating > 0) this.activeChips.push(`${this.minRating}+ Stars`);
    if (this.minPrice > this.priceMin || this.maxPrice < this.priceMax) {
      this.activeChips.push(`$${this.minPrice}–$${this.maxPrice}`);
    }
    if (this.searchQuery) {
      this.activeChips.push(`Search: "${this.searchQuery}"`);
    }
    this.applySortOrder();
  }

  removeChip(chip: string) {
    // 1. Check if category matches
    const catFilter = this.categoryFilters.find(c => c.label === chip);
    if (catFilter) {
      this.activeCategory = 'all';
    } else {
      // 2. Check if color matches
      const colorFilter = this.colorFilters.find(c => c.label === chip);
      if (colorFilter) {
        this.activeColor = '';
      } else if (chip.endsWith('+ Stars')) {
        this.minRating = 0;
      } else if (chip.startsWith('$')) {
        this.minPrice = this.priceMin;
        this.maxPrice = this.priceMax;
      } else if (chip.startsWith('Search: "')) {
        this.searchQuery = '';
      }
    }
    this.currentPage = 1;
    this.applyFilters();
  }

  applySortOrder() {
    if (this.sortBy === 'price-low') {
      this.filteredProducts = [...this.filteredProducts].sort((a, b) => a.price - b.price);
    } else if (this.sortBy === 'price-high') {
      this.filteredProducts = [...this.filteredProducts].sort((a, b) => b.price - a.price);
    } else if (this.sortBy === 'rating') {
      this.filteredProducts = [...this.filteredProducts].sort((a, b) => b.rating - a.rating);
    } else {
      // default: 'popular' (e.g. by review count desc or id asc)
      this.filteredProducts = [...this.filteredProducts].sort((a, b) => Number(b.reviews) - Number(a.reviews));
    }
  }

  clearFilters() {
    this.activeCategory = 'all';
    this.activeColor = '';
    this.minRating = 0;
    this.minPrice = this.priceMin;
    this.maxPrice = this.priceMax;
    this.searchQuery = '';
    this.activeChips = [];
    this.currentPage = 1;
    this.filteredProducts = [...this.allProducts];
    this.applySortOrder();
  }

  sort() { 
    this.currentPage = 1;
    this.applySortOrder(); 
  }

  colorOutline(val: string): string {
    return this.activeColor === val ? '2px solid #1c3829' : '2px solid transparent';
  }

  constructor(
    private titleService: Title,
    private productService: ProductService,
    private route: ActivatedRoute
  ) {
    this.titleService.setTitle('Backpacks — PICCOLLO');
  }

  ngOnInit() {
    this.loadingProducts = true;
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.allProducts = products;
        if (products.length > 0) {
          const prices = products.map(p => p.price);
          const min = Math.floor(Math.min(...prices) / 10) * 10;
          const max = Math.ceil(Math.max(...prices) / 10) * 10;
          this.priceMin = min;
          this.priceMax = max;
          this.minPrice = min;
          this.maxPrice = max;
        }

        // Subscribe to query parameters to filter by category
        this.route.queryParams.subscribe(params => {
          if (params['category']) {
            this.activeCategory = params['category'].toLowerCase();
          } else {
            this.activeCategory = 'all';
          }
          this.updateCategoryCounts();
          this.applyFilters();
          this.loadingProducts = false;
        });
      },
      error: (err) => {
        this.loadingProducts = false;
        console.error('Error loading products from backend', err);
      }
    });
  }
}
