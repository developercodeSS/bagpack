import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Title, Meta } from '@angular/platform-browser';
import { StoreService, Store } from '../../shared/services/store.service';

@Component({
  selector: 'app-find-store',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <!-- Hero Header -->
    <section class="bg-brand-green relative overflow-hidden">
      <div class="absolute inset-0 opacity-10">
        <div class="absolute top-0 right-0 w-96 h-96 rounded-full bg-brand-gold blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
      </div>
      <div class="max-w-container mx-auto px-4 sm:px-6 py-16 md:py-24 relative">
        <div class="max-w-2xl">
          <span class="inline-block text-brand-gold font-sans text-xs tracking-[0.2em] uppercase mb-4">Across the Country</span>
          <h1 class="font-display text-6xl md:text-8xl text-brand-cream leading-none mb-5">Find a Store<br>Near You</h1>
          <p class="text-brand-cream/65 font-sans text-sm md:text-base leading-relaxed max-w-lg">
            Visit us in person at one of our flagship locations or find a trusted partner retailer carrying our full range of herbal products.
          </p>
        </div>
      </div>
    </section>

    <main class="bg-brand-cream min-h-screen">

      <!-- Search + Filter Bar -->
      <section class="bg-white border-b border-brand-border shadow-sm">
        <div class="max-w-container mx-auto px-4 sm:px-6 py-5">
          <!-- Search -->
          <div class="flex gap-0 mb-4 max-w-xl">
            <div class="relative flex-1">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-brand-green/40">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10Z" stroke="currentColor" stroke-width="1.5"/>
                  <path d="M13 13L10.5 10.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </span>
              <input
                type="text"
                [(ngModel)]="searchQuery"
                (input)="onSearch()"
                placeholder="Search by city or postcode..."
                class="w-full pl-11 pr-4 py-3.5 border border-brand-border border-r-0 font-sans text-sm text-brand-green placeholder-brand-green/35 outline-none focus:border-brand-green transition-colors bg-white"
              />
            </div>
            <button
              (click)="onSearch()"
              class="px-6 py-3.5 bg-brand-green text-brand-cream font-sans text-sm font-semibold hover:bg-brand-green-dark transition-colors border border-brand-green whitespace-nowrap"
            >
              Search
            </button>
          </div>
          <!-- Filter Pills -->
          <div class="flex items-center gap-2 flex-wrap">
            @for (filter of filters; track filter) {
              <button
                (click)="setFilter(filter)"
                [class]="activeFilter() === filter
                  ? 'px-4 py-2 bg-brand-green text-brand-cream font-sans text-xs font-semibold tracking-wide transition-all border border-brand-green'
                  : 'px-4 py-2 bg-transparent text-brand-green/70 font-sans text-xs font-semibold tracking-wide transition-all border border-brand-border hover:border-brand-green/40 hover:text-brand-green'"
              >{{ filter }}</button>
            }
            <span class="ml-auto font-sans text-xs text-brand-green/40">
              {{ filteredStores().length }} location{{ filteredStores().length !== 1 ? 's' : '' }} found
            </span>
          </div>
        </div>
      </section>

      <div class="max-w-container mx-auto px-4 sm:px-6 py-10 md:py-12">

        <!-- Map Placeholder -->
        <div class="relative mb-10 border border-brand-border overflow-hidden" style="height: 340px;">
          <!-- Map background -->
          <div class="absolute inset-0 bg-[#d8e8d4]">
            <!-- Grid lines -->
            <svg class="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#b8d4b8" stroke-width="0.5"/>
                </pattern>
                <pattern id="road-h" width="120" height="120" patternUnits="userSpaceOnUse">
                  <rect x="0" y="55" width="120" height="10" fill="#f0ece4" opacity="0.9"/>
                  <rect x="55" y="0" width="10" height="120" fill="#f0ece4" opacity="0.9"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)"/>
              <rect width="100%" height="100%" fill="url(#road-h)" opacity="0.6"/>
              <!-- Some block fills -->
              <rect x="80" y="60" width="60" height="40" fill="#c8d8c4" opacity="0.6" rx="2"/>
              <rect x="200" y="140" width="80" height="50" fill="#c8d8c4" opacity="0.6" rx="2"/>
              <rect x="320" y="80" width="55" height="35" fill="#c8d8c4" opacity="0.6" rx="2"/>
              <rect x="450" y="60" width="70" height="45" fill="#c8d8c4" opacity="0.6" rx="2"/>
              <rect x="600" y="150" width="65" height="40" fill="#c8d8c4" opacity="0.6" rx="2"/>
              <rect x="720" y="70" width="80" height="50" fill="#c8d8c4" opacity="0.6" rx="2"/>
              <!-- Water feature -->
              <ellipse cx="380" cy="260" rx="140" ry="50" fill="#a8c8d8" opacity="0.5"/>
            </svg>

            <!-- Store Pin Markers -->
            @for (store of filteredStores(); track store.id) {
              <div
                class="absolute transform -translate-x-1/2 -translate-y-full cursor-pointer group"
                [style.left]="store.mapX"
                [style.top]="store.mapY"
              >
                <div class="relative">
                  <!-- Pin -->
                  <svg width="28" height="36" viewBox="0 0 28 36" fill="none"
                       [class]="store.type === 'Flagship' ? 'drop-shadow-md' : 'drop-shadow'">
                    <path d="M14 0C6.268 0 0 6.268 0 14C0 24.5 14 36 14 36C14 36 28 24.5 28 14C28 6.268 21.732 0 14 0Z"
                          [attr.fill]="store.type === 'Flagship' ? '#1c3829' : '#d4a853'"/>
                    <circle cx="14" cy="14" r="5" fill="white"/>
                  </svg>
                  <!-- Tooltip on hover -->
                  <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-brand-green text-brand-cream font-sans text-[10px] px-2.5 py-1.5 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
                    {{ store.name }}
                    <div class="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-brand-green"></div>
                  </div>
                </div>
              </div>
            }

            <!-- Map Legend -->
            <div class="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm border border-brand-border px-3 py-2 flex items-center gap-4">
              <div class="flex items-center gap-1.5">
                <svg width="12" height="16" viewBox="0 0 28 36" fill="none">
                  <path d="M14 0C6.268 0 0 6.268 0 14C0 24.5 14 36 14 36C14 36 28 24.5 28 14C28 6.268 21.732 0 14 0Z" fill="#1c3829"/>
                  <circle cx="14" cy="14" r="5" fill="white"/>
                </svg>
                <span class="font-sans text-[10px] text-brand-green">Flagship</span>
              </div>
              <div class="flex items-center gap-1.5">
                <svg width="12" height="16" viewBox="0 0 28 36" fill="none">
                  <path d="M14 0C6.268 0 0 6.268 0 14C0 24.5 14 36 14 36C14 36 28 24.5 28 14C28 6.268 21.732 0 14 0Z" fill="#d4a853"/>
                  <circle cx="14" cy="14" r="5" fill="white"/>
                </svg>
                <span class="font-sans text-[10px] text-brand-green">Partner</span>
              </div>
            </div>

            <!-- "Interactive map" label -->
            <div class="absolute top-3 right-3 bg-white/80 backdrop-blur-sm border border-brand-border px-3 py-1.5">
              <span class="font-sans text-[10px] text-brand-green/50 tracking-wide">Map View</span>
            </div>
          </div>
        </div>

        <!-- Section label -->
        <div class="flex items-center gap-4 mb-6">
          <span class="font-sans text-xs font-semibold tracking-[0.2em] uppercase text-brand-green/50">Store Listings</span>
          <div class="flex-1 h-px bg-brand-border"></div>
        </div>

        <!-- Store Cards Grid -->
        @if (filteredStores().length > 0) {
          <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
            @for (store of filteredStores(); track store.id) {
              <div class="group bg-white border border-brand-border hover:border-brand-green/30 hover:shadow-lg transition-all duration-300 flex flex-col">
                <!-- Card Header -->
                <div class="p-5 pb-4 border-b border-brand-border flex items-start justify-between gap-3">
                  <div>
                    <div class="flex items-center gap-2 mb-1">
                      <span [class]="store.type === 'Flagship'
                        ? 'inline-block text-[10px] font-bold font-sans tracking-[0.12em] uppercase px-2 py-0.5 bg-brand-green text-brand-cream'
                        : store.type === 'Partner Retailer'
                          ? 'inline-block text-[10px] font-bold font-sans tracking-[0.12em] uppercase px-2 py-0.5 bg-brand-gold text-brand-green'
                          : 'inline-block text-[10px] font-bold font-sans tracking-[0.12em] uppercase px-2 py-0.5 bg-brand-tint text-brand-green border border-brand-border'"
                      >{{ store.type }}</span>
                    </div>
                    <h3 class="font-display text-2xl text-brand-green leading-tight group-hover:text-brand-green-dark transition-colors">
                      {{ store.name }}
                    </h3>
                  </div>
                  <span class="shrink-0 bg-brand-tint border border-brand-border font-sans text-xs font-semibold text-brand-green px-2.5 py-1">
                    {{ store.distance }}
                  </span>
                </div>

                <!-- Card Body -->
                <div class="p-5 flex-1 space-y-3">
                  <!-- Address -->
                  <div class="flex gap-3">
                    <span class="shrink-0 mt-0.5 text-brand-green/40">
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                        <path d="M8 1C5.239 1 3 3.239 3 6C3 10 8 15 8 15C8 15 13 10 13 6C13 3.239 10.761 1 8 1Z" stroke="currentColor" stroke-width="1.4" fill="none"/>
                        <circle cx="8" cy="6" r="1.5" stroke="currentColor" stroke-width="1.4"/>
                      </svg>
                    </span>
                    <div>
                      <p class="font-sans text-xs text-brand-green/80 leading-snug">{{ store.address }}</p>
                      <p class="font-sans text-xs text-brand-green/50">{{ store.city }}</p>
                    </div>
                  </div>
                  <!-- Phone -->
                  <div class="flex gap-3 items-center">
                    <span class="shrink-0 text-brand-green/40">
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                        <path d="M2 3C2 2.448 2.448 2 3 2H5.5L6.5 5L5 6C5.796 7.617 7.383 9.204 9 10L10 8.5L13 9.5V12C13 12.552 12.552 13 12 13C6.477 13 2 8.523 2 3Z" stroke="currentColor" stroke-width="1.4" fill="none"/>
                      </svg>
                    </span>
                    <p class="font-sans text-xs text-brand-green/70">{{ store.phone }}</p>
                  </div>
                  <!-- Hours -->
                  <div class="flex gap-3 items-center">
                    <span class="shrink-0 text-brand-green/40">
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                        <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.4"/>
                        <path d="M8 5V8.5L10.5 10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
                      </svg>
                    </span>
                    <p class="font-sans text-xs text-brand-green/70">{{ store.hours }}</p>
                  </div>
                </div>

                <!-- Card Footer -->
                <div class="p-5 pt-0">
                  <a
                    href="https://maps.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="w-full flex items-center justify-center gap-2 py-3 border border-brand-green text-brand-green font-sans text-xs font-semibold tracking-wide hover:bg-brand-green hover:text-brand-cream transition-all group-hover:border-brand-green"
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path d="M8 1C5.239 1 3 3.239 3 6C3 10 8 15 8 15C8 15 13 10 13 6C13 3.239 10.761 1 8 1Z" stroke="currentColor" stroke-width="1.4" fill="none"/>
                      <circle cx="8" cy="6" r="1.5" stroke="currentColor" stroke-width="1.4"/>
                    </svg>
                    Get Directions
                  </a>
                </div>
              </div>
            }
          </div>
        } @else {
          <!-- Empty state -->
          <div class="text-center py-20">
            <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-brand-tint border border-brand-border flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 16 16" fill="none">
                <path d="M8 1C5.239 1 3 3.239 3 6C3 10 8 15 8 15C8 15 13 10 13 6C13 3.239 10.761 1 8 1Z" stroke="#1c3829" stroke-width="1.4" fill="none"/>
                <circle cx="8" cy="6" r="1.5" stroke="#1c3829" stroke-width="1.4"/>
              </svg>
            </div>
            <h3 class="font-display text-3xl text-brand-green mb-2">No Stores Found</h3>
            <p class="font-sans text-sm text-brand-green/50 mb-6">Try adjusting your search or filter.</p>
            <button (click)="clearSearch()" class="px-6 py-3 border border-brand-green text-brand-green font-sans text-sm font-semibold hover:bg-brand-green hover:text-brand-cream transition-all">
              Clear Search
            </button>
          </div>
        }

        <!-- Online ordering CTA -->
        <div class="bg-brand-green p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span class="inline-block text-brand-gold font-sans text-xs tracking-[0.2em] uppercase mb-2">Can't Visit In Person?</span>
            <h3 class="font-display text-4xl md:text-5xl text-brand-cream leading-tight">Order Online,<br>Delivered to Your Door</h3>
          </div>
          <a routerLink="/products"
             class="shrink-0 px-8 py-4 bg-brand-gold text-brand-green font-sans text-sm font-bold tracking-wide hover:bg-brand-gold/90 transition-colors whitespace-nowrap">
            Shop All Products
          </a>
        </div>

      </div>
    </main>
  `,
})
export class FindStoreComponent implements OnInit {
  filters = ['All Stores', 'Flagship', 'Partner Retailer', 'Online Stockist'];
  activeFilter = signal('All Stores');
  searchQuery = '';

  stores = signal<Store[]>([]);

  filteredStores = computed(() => {
    const filter = this.activeFilter();
    const query = this.searchQuery.toLowerCase().trim();
    let result = this.stores();
    if (filter !== 'All Stores') {
      result = result.filter(s => s.type === filter);
    }
    if (query) {
      result = result.filter(s =>
        s.city.toLowerCase().includes(query) ||
        s.name.toLowerCase().includes(query) ||
        s.address.toLowerCase().includes(query)
      );
    }
    return result;
  });

  constructor(
    private titleService: Title,
    private metaService: Meta,
    private storeService: StoreService
  ) {}

  ngOnInit() {
    this.titleService.setTitle('Find a Store — Herb House');
    this.metaService.updateTag({
      name: 'description',
      content: 'Find a Herb House flagship store or authorised stockist near you. Visit us in person or explore our online partners for home delivery.',
    });

    this.storeService.getStores().subscribe(data => {
      this.stores.set(data);
    });
  }

  setFilter(filter: string) {
    this.activeFilter.set(filter);
  }

  onSearch() {
    // Signal reactivity handles filtering via computed
  }

  clearSearch() {
    this.searchQuery = '';
    this.activeFilter.set('All Stores');
  }
}
