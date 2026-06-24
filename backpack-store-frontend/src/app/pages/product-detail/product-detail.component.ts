import { Component, OnInit } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { CartService } from '../../shared/services/cart.service';
import { ProductService, Product, Review } from '../../shared/services/product.service';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [NgFor, NgIf, RouterLink, FormsModule],
  template: `
    <!-- Breadcrumb -->
    <div class="bg-brand-cream border-b border-brand-border">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-3 flex items-center gap-2 flex-wrap">
        <a routerLink="/home"     class="text-[12.5px] text-[#777] no-underline font-sans transition-colors duration-200 hover:text-brand-green">Home</a>
        <span class="text-[13px] text-[#aaa]">›</span>
        <a routerLink="/products" class="text-[12.5px] text-[#777] no-underline font-sans transition-colors duration-200 hover:text-brand-green">Backpacks</a>
        <span class="text-[13px] text-[#aaa]">›</span>
        <span class="text-[12.5px] text-[#1a1a1a] font-sans font-medium">{{ product?.name || 'Loading...' }}</span>
      </div>
    </div>

    <!-- Product Section -->
    <section class="py-14 pb-16" *ngIf="product; else productSkeleton">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-start">

        <!-- Gallery -->
        <div>
          <div class="bg-[#edeae2] rounded-[20px] p-6 md:p-11 md:px-8 flex items-center justify-center min-h-[260px] md:min-h-[380px] mb-3.5 transition-colors duration-300">
            <img class="w-full h-full object-cover rounded-xl max-h-[340px]" [src]="mainImage" [alt]="product.name">
          </div>
          <div class="flex gap-2.5">
            <div *ngFor="let img of images; let i = index"
                 (click)="selectImage(i)"
                 class="flex-1 h-24 rounded-xl cursor-pointer flex items-center justify-center border-2 transition-all duration-200 hover:-translate-y-0.5 overflow-hidden"
                 [class.border-brand-green]="selectedImageIdx === i"
                 [class.border-transparent]="selectedImageIdx !== i">
              <img [src]="img" alt="" class="w-full h-full object-cover">
            </div>
          </div>
        </div>

        <!-- Product Info -->
        <div>
          <h1 class="font-display text-[34px] sm:text-[40px] md:text-[46px] leading-[1.08] text-[#111] mb-2 tracking-[0.015em] uppercase">
            {{ product.name }}
          </h1>
          <p class="text-[13.5px] text-[#888] mb-[18px] font-light">{{ product.category }} Backpack</p>

          <!-- Price -->
          <div class="flex items-center gap-3 mb-3.5">
            <span class="text-[16px] text-[#aaa] line-through">\${{ product.original }}</span>
            <span class="text-[24px] font-bold text-[#111]">\${{ product.price }}</span>
            <span class="bg-[#3a7c55] text-white text-[11px] font-semibold px-[9px] py-[3px] rounded tracking-[0.03em]">Special Price</span>
          </div>

          <!-- Rating -->
          <div class="flex items-center gap-2 mb-[22px] pb-[22px] border-b border-brand-border">
            <div class="flex">
              <span *ngFor="let s of starRange" class="text-[15px]" [style.color]="s <= product.rating ? '#d4a853' : '#e0dbd4'">★</span>
            </div>
            <span class="text-[13px] text-[#777]">({{ product.rating }}) &nbsp;·&nbsp; {{ product.reviews }} Reviews &nbsp;·&nbsp; Authentic Quality</span>
          </div>

          <!-- Color Swatches -->
          <div class="mb-[22px]" *ngIf="colors && colors.length > 0">
            <p class="text-[13px] text-[#666] mb-2.5">Available Color :</p>
            <div class="flex gap-2.5">
              <button *ngFor="let c of colors; let i = index"
                      (click)="selectColor(i)"
                      [style.background-color]="c"
                      class="w-[26px] h-[26px] rounded-full border-2 border-transparent cursor-pointer transition-all duration-200 hover:scale-110 outline-2 outline-offset-2"
                      [class.outline-brand-green]="selectedColorIdx === i"
                      [class.outline-transparent]="selectedColorIdx !== i">
              </button>
            </div>
          </div>

          <!-- Accordions — use global .acc-body class for max-height animation -->
          <div class="border-t border-brand-border mb-7">

            <div class="border-b border-brand-border">
              <button (click)="toggle('description')"
                      class="w-full flex justify-between items-center py-4 bg-transparent border-0 cursor-pointer font-sans text-[14.5px] font-medium text-[#111] text-left">
                <span>Descriptions</span>
                <svg class="transition-transform duration-300 shrink-0" [class.rotate-180]="openAcc === 'description'"
                     width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M6 9l6 6 6-6"/>
                </svg>
              </button>
              <div class="acc-body" [class.open]="openAcc === 'description'">
                <p class="text-[13px] leading-[1.75] text-[#555]">{{ product.description }}</p>
              </div>
            </div>

            <div class="border-b border-brand-border" *ngIf="product.specifications && product.specifications.length > 0">
              <button (click)="toggle('specification')"
                      class="w-full flex justify-between items-center py-4 bg-transparent border-0 cursor-pointer font-sans text-[14.5px] font-medium text-[#111] text-left">
                <span>Specification</span>
                <svg class="transition-transform duration-300 shrink-0" [class.rotate-180]="openAcc === 'specification'"
                     width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M6 9l6 6 6-6"/>
                </svg>
              </button>
              <div class="acc-body" [class.open]="openAcc === 'specification'">
                <ul class="pl-4 text-[13px] text-[#555] leading-[2.1] list-disc">
                  <li *ngFor="let spec of product.specifications">{{ spec }}</li>
                </ul>
              </div>
            </div>

            <div class="border-b border-brand-border" *ngIf="product.features && product.features.length > 0">
              <button (click)="toggle('feature')"
                      class="w-full flex justify-between items-center py-4 bg-transparent border-0 cursor-pointer font-sans text-[14.5px] font-medium text-[#111] text-left">
                <span>Features</span>
                <svg class="transition-transform duration-300 shrink-0" [class.rotate-180]="openAcc === 'feature'"
                     width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M6 9l6 6 6-6"/>
                </svg>
              </button>
              <div class="acc-body" [class.open]="openAcc === 'feature'">
                <ul class="pl-4 text-[13px] text-[#555] leading-[2.1] list-disc">
                  <li *ngFor="let feat of product.features">{{ feat }}</li>
                </ul>
              </div>
            </div>
          </div>

          <!-- CTA Buttons -->
          <div class="flex gap-3">
            <ng-container *ngIf="product.stock > 0; else outOfStockCTA">
              <button (click)="addToCart()"
                      class="flex-1 py-[14px] border-[1.5px] border-brand-green bg-transparent text-brand-green font-sans text-[14px] font-semibold rounded-lg cursor-pointer transition-all duration-200 hover:bg-brand-green hover:text-white">
                Add To Cart
              </button>
              <button (click)="checkoutNow()"
                      class="flex-1 py-[14px] bg-brand-green text-white border-[1.5px] border-brand-green font-sans text-[14px] font-semibold rounded-lg cursor-pointer transition-all duration-200 hover:bg-brand-green-dark hover:border-brand-green-dark">
                Checkout Now
              </button>
            </ng-container>
            <ng-template #outOfStockCTA>
              <button disabled
                      class="w-full py-[14.5px] bg-[#f8f9fa] border border-[#e9ecef] text-[#adb5bd] font-sans text-[14px] font-semibold rounded-lg cursor-not-allowed select-none flex items-center justify-center gap-1.5 shadow-inner">
                🚫 Out of Stock
              </button>
            </ng-template>
          </div>
        </div>

      </div>
    </section>

    <!-- Product Skeleton Loader -->
    <ng-template #productSkeleton>
      <section class="py-14 pb-16">
        <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-start animate-pulse">
          <!-- Gallery Skeleton -->
          <div>
            <div class="bg-brand-border/40 rounded-[20px] min-h-[260px] md:min-h-[380px] mb-3.5"></div>
            <div class="flex gap-2.5">
              <div class="flex-1 h-24 bg-brand-border/40 rounded-xl"></div>
              <div class="flex-1 h-24 bg-brand-border/40 rounded-xl"></div>
              <div class="flex-1 h-24 bg-brand-border/40 rounded-xl"></div>
            </div>
          </div>
          <!-- Info Skeleton -->
          <div class="flex flex-col gap-5 pt-3">
            <div class="h-11 bg-brand-border/40 rounded-xl w-4/5"></div>
            <div class="h-4 bg-brand-border/40 rounded w-1/4 mb-2"></div>
            <div class="h-7 bg-brand-border/40 rounded w-1/3 mb-4"></div>
            <div class="h-1 bg-brand-border/30 rounded w-full my-1"></div>
            <div class="h-20 bg-brand-border/40 rounded-2xl w-full mt-2"></div>
            <div class="flex gap-3 mt-7">
              <div class="flex-1 h-13 bg-brand-border/40 rounded-lg"></div>
              <div class="flex-1 h-13 bg-brand-border/40 rounded-lg"></div>
            </div>
          </div>
        </div>
      </section>
    </ng-template>

    <!-- Reviews Section -->
    <section class="py-10 md:py-14 pb-12 md:pb-16" *ngIf="product && isBrowser">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">
        <h2 class="font-display text-[24px] md:text-[30px] tracking-[0.05em] text-[#1a1a1a] mb-7 md:mb-9">RATING &amp; REVIEWS</h2>

        <div class="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-8 md:gap-12 items-start">

          <!-- Score Overview & Review Form -->
          <div class="flex flex-col gap-5">
            <div>
              <div class="font-display text-[96px] leading-[0.9] text-[#111]">
                {{ product.rating }}<span class="text-[36px] text-[#bbb]">/5</span>
              </div>
              <div class="flex flex-col gap-[7px] mt-4">
                <div *ngFor="let bar of ratingBars" class="flex items-center gap-2">
                  <span class="text-[12px] text-[#777] w-2">{{bar.stars}}</span>
                  <div class="flex-1 h-[6px] bg-brand-border rounded-sm overflow-hidden">
                    <div class="h-full bg-brand-green rounded-sm" [style.width.%]="bar.pct"></div>
                  </div>
                  <span class="text-[11px] text-[#aaa] w-7 text-right">{{bar.pct}}%</span>
                </div>
              </div>
              <p class="text-[13px] text-[#777] mt-3">({{ product.reviews }} Reviews)</p>
            </div>

            <!-- Write a Review block -->
            <div *ngIf="isLoggedIn; else loginPrompt" class="bg-white border border-brand-border rounded-[14px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
              <h3 class="font-sans text-[14.5px] font-semibold text-[#111] mb-3">Write a Review</h3>
              
              <!-- Review Error -->
              <div *ngIf="reviewError" class="text-red-600 text-[12px] mb-2.5 font-sans">{{ reviewError }}</div>
              
              <form (ngSubmit)="submitReview()" class="flex flex-col gap-3">
                <div class="flex gap-1.5 items-center">
                  <span class="text-[12.5px] text-[#555] mr-1">Your Rating:</span>
                  <button type="button" *ngFor="let star of starRange" 
                          (click)="newRating = star" 
                          class="bg-transparent border-0 cursor-pointer p-0.5 text-[20px] transition-colors leading-none"
                          [style.color]="star <= newRating ? '#d4a853' : '#e0dbd4'">
                    ★
                  </button>
                </div>
                <textarea name="comment" [(ngModel)]="newComment" required 
                          placeholder="Share your experience with this backpack..." 
                          class="w-full p-3 bg-brand-cream border border-brand-border rounded-lg font-sans text-[13px] text-[#111] placeholder-[#bbb] outline-none min-h-[85px] resize-none focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/10 transition-all"></textarea>
                <button type="submit" [disabled]="submittingReview" 
                        class="w-full py-2.5 bg-brand-green text-white font-sans text-[13px] font-semibold rounded-lg border-0 cursor-pointer hover:bg-brand-green-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  {{ submittingReview ? 'Submitting...' : 'Submit Review' }}
                </button>
              </form>
            </div>
            
            <ng-template #loginPrompt>
              <div class="bg-white border border-brand-border rounded-[14px] p-5 text-center shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                <p class="font-sans text-[13px] text-[#555] mb-3 leading-relaxed">Sign in to share your experience with this product!</p>
                <a routerLink="/auth/login" class="inline-block py-2 px-5 bg-brand-green text-white font-sans text-[13px] font-semibold rounded-lg no-underline hover:bg-brand-green-dark transition-colors">
                  Sign In to Review
                </a>
              </div>
            </ng-template>
          </div>

          <!-- Dynamic Review Cards -->
          <div class="flex flex-col gap-4">
            <ng-container *ngIf="!loadingReviews; else reviewsSkeleton">
              <div *ngFor="let rev of reviewsList" class="bg-white rounded-[14px] p-5 px-[22px] shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                <div class="flex justify-between items-center mb-[7px]">
                  <span class="text-[14px] font-semibold text-[#111]">{{ rev.user?.name || 'Anonymous' }}</span>
                </div>
                <div class="flex gap-px mb-2.5">
                  <span *ngFor="let s of starRange" class="text-[13px]" 
                        [style.color]="s <= rev.rating ? '#d4a853' : '#e0dbd4'">★</span>
                </div>
                <p class="text-[13px] leading-[1.65] text-[#555] mb-3.5">"{{ rev.comment }}"</p>
                <div class="flex items-center justify-between">
                  <div class="w-8 h-8 rounded-full bg-brand-green/10 text-brand-green flex items-center justify-center text-[11.5px] font-bold">
                    {{ getInitials(rev.user?.name) }}
                  </div>
                  <span class="text-[12px] text-[#aaa]">{{ formatDate(rev.createdAt) }}</span>
                </div>
              </div>
              
              <!-- Empty State -->
              <div *ngIf="reviewsList.length === 0" class="bg-white border border-brand-border border-dashed rounded-[14px] p-8 text-center text-[#777] font-sans text-[13.5px]">
                No reviews yet for this product. Be the first to leave a review!
              </div>
            </ng-container>

            <!-- Reviews Skeleton Loader -->
            <ng-template #reviewsSkeleton>
              <div *ngFor="let i of [1, 2]" class="bg-white rounded-[14px] p-5 px-[22px] shadow-[0_4px_20px_rgba(0,0,0,0.02)] animate-pulse flex flex-col gap-3">
                <div class="h-4 bg-brand-border/40 rounded w-1/3"></div>
                <div class="h-3 bg-brand-border/40 rounded w-1/4"></div>
                <div class="h-14 bg-brand-border/30 rounded-lg w-full"></div>
                <div class="flex items-center justify-between mt-1">
                  <div class="w-8 h-8 rounded-full bg-brand-border/40"></div>
                  <div class="h-3 bg-brand-border/40 rounded w-1/5"></div>
                </div>
              </div>
            </ng-template>
          </div>
        </div>
      </div>
    </section>

    <!-- Recommended Section -->
    <section class="py-14 pb-16">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">
        <h2 class="font-display text-[24px] md:text-[30px] tracking-[0.05em] text-[#1a1a1a] mb-7 md:mb-9">RECOMMENDED FOR YOU</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-[18px]">
          <div *ngFor="let p of recommended"
               [routerLink]="['/product']"
               [queryParams]="{ id: p.id }"
               class="bg-white rounded-[16px] overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-1.5 hover:shadow-[0_14px_36px_rgba(0,0,0,0.09)]">
            <div class="flex items-center justify-center min-h-[175px] overflow-hidden">
              <img [src]="p.img" [alt]="p.name" class="w-full h-[175px] object-cover">
            </div>
            <div class="px-4 pt-3.5 pb-[18px]">
              <p class="text-[13px] font-medium text-[#111] mb-2">{{p.name}}</p>
              <div class="flex gap-[5px] mb-2">
                <span *ngFor="let d of p.dots" class="w-[9px] h-[9px] rounded-full" [style.background-color]="d"></span>
              </div>
              <div class="flex items-center gap-[7px]">
                <span class="text-[15px] font-bold text-[#111]">$150</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Deal Banner -->
    <section class="pb-16">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">
        <div class="bg-brand-green rounded-[18px] md:rounded-[22px] overflow-hidden grid grid-cols-1 md:grid-cols-2 items-center p-8 md:p-16 gap-8">
          <div>
            <span class="block text-[12px] font-medium text-brand-green-light tracking-[0.06em] mb-4">(WINTER DEAL DAYS)</span>
            <h2 class="font-display text-[36px] sm:text-[46px] md:text-[54px] text-white leading-[1.08] mb-4 tracking-[0.02em]">
              Save 20% or more<br>on Backpacks
            </h2>
            <p class="text-[13.5px] text-brand-green-light mb-[30px] leading-[1.65] max-w-[320px]">
              Unlock Winter Savings: Get 20% or More Off Your Next Premium Custom Backpack.
            </p>
            <button routerLink="/products" class="bg-transparent border-[1.5px] border-white text-white py-3 px-[30px] font-sans text-[14px] font-semibold rounded-lg cursor-pointer transition-colors duration-200 hover:bg-white/10">
              Shop Now
            </button>
          </div>
          <div class="flex items-end justify-center">
            <svg viewBox="0 0 220 300" xmlns="http://www.w3.org/2000/svg" class="w-[220px] h-[300px]">
              <ellipse cx="110" cy="292" rx="75" ry="8" fill="rgba(0,0,0,0.15)"/>
              <rect x="88" y="210" width="20" height="72" rx="10" fill="#2d3444"/>
              <rect x="112" y="210" width="20" height="72" rx="10" fill="#2d3444"/>
              <ellipse cx="98" cy="283" rx="16" ry="7" fill="#1a1f2e"/>
              <ellipse cx="122" cy="283" rx="16" ry="7" fill="#1a1f2e"/>
              <rect x="76" y="118" width="68" height="98" rx="14" fill="#e8855a"/>
              <path d="M96 118 Q110 132 124 118" fill="#d4703f"/>
              <rect x="40" y="122" width="36" height="16" rx="8" fill="#e8855a"/>
              <rect x="144" y="122" width="36" height="16" rx="8" fill="#e8855a"/>
              <circle cx="42" cy="130" r="9" fill="#f5c9a0"/>
              <circle cx="178" cy="130" r="9" fill="#f5c9a0"/>
              <rect x="102" y="100" width="16" height="22" rx="8" fill="#f5c9a0"/>
              <ellipse cx="110" cy="80" rx="28" ry="30" fill="#f5c9a0"/>
              <ellipse cx="110" cy="58" rx="28" ry="18" fill="#1a0a02"/>
              <ellipse cx="110" cy="72" rx="30" ry="12" fill="#1a0a02"/>
              <ellipse cx="102" cy="82" rx="3" ry="3.5" fill="#d4956a"/>
              <ellipse cx="118" cy="82" rx="3" ry="3.5" fill="#d4956a"/>
              <path d="M104 92 Q110 97 116 92" stroke="#c07850" stroke-width="1.5" fill="none" stroke-linecap="round"/>
              <rect x="52" y="130" width="40" height="52" rx="10" fill="#7ba3be"/>
              <rect x="58" y="148" width="28" height="24" rx="6" fill="#5a8aab" fill-opacity="0.8"/>
              <path d="M62 130 C62 116 80 116 80 130" stroke="#5a8aab" stroke-width="6" fill="none" stroke-linecap="round"/>
              <rect x="130" y="220" width="72" height="52" rx="12" fill="#9ca3af"/>
              <path d="M135 222 Q166 216 199 222" stroke="#7b8fa0" stroke-width="2" fill="none"/>
              <rect x="140" y="230" width="52" height="36" rx="8" fill="#7b8fa0" fill-opacity="0.7"/>
              <rect x="148" y="218" width="10" height="24" rx="3" fill="#e74c3c" fill-opacity="0.8"/>
              <rect x="162" y="215" width="10" height="28" rx="3" fill="#3498db" fill-opacity="0.8"/>
            </svg>
          </div>
        </div>
      </div>
    </section>

    <!-- Subscribe Section -->
    <section class="py-16 pb-[72px]">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">
        <div class="flex items-center gap-4 md:gap-[22px] flex-wrap">
          <h2 class="font-display text-[48px] sm:text-[64px] md:text-[86px] text-brand-green tracking-[0.01em] leading-none">SUBSCRIBE US</h2>
          <button class="w-[54px] h-[54px] rounded-full border-2 border-[#1a1a1a] bg-transparent flex items-center justify-center cursor-pointer text-[#1a1a1a] transition-all duration-200 hover:bg-brand-green hover:border-brand-green hover:text-white">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M7 17L17 7M17 7H7M17 7v10"/>
            </svg>
          </button>
        </div>
      </div>
    </section>
  `,
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  selectedImageIdx = 0;
  selectedColorIdx = 0;
  openAcc = 'description';
  starRange = [1, 2, 3, 4, 5];

  // Dynamic review state variables
  reviewsList: Review[] = [];
  newRating = 5;
  newComment = '';
  submittingReview = false;
  reviewError = '';
  isLoggedIn = false;
  isBrowser = false;
  loadingReviews = false;

  get images(): string[] {
    return this.product?.images || [];
  }

  get mainImage(): string {
    return this.images[this.selectedImageIdx] || this.product?.img || '';
  }

  get colors(): string[] {
    return this.product?.dots || [];
  }

  get ratingBars() {
    const total = this.reviewsList.length;
    const counts: { [key: number]: number } = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    this.reviewsList.forEach(r => {
      const rating = Math.round(r.rating);
      if (counts[rating] !== undefined) {
        counts[rating]++;
      }
    });
    return [5, 4, 3, 2, 1].map(stars => {
      const count = counts[stars] || 0;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return { stars, pct };
    });
  }

  recommended = [
    { id: 1, img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop&auto=format&q=80', name: 'Expandable Knack Pack', dots: ['#7ba3be', '#7b5ea8', '#374151'] },
    { id: 2, img: 'https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=400&h=300&fit=crop&auto=format&q=80', name: 'Urban Commuter Pro', dots: ['#7b5ea8', '#374151', '#7ba3be'] },
    { id: 3, img: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?w=400&h=300&fit=crop&auto=format&q=80', name: 'Executive Laptop Bag', dots: ['#374151', '#111827', '#7ba3be'] },
    { id: 4, img: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&h=300&fit=crop&auto=format&q=80', name: 'Sport Sling Compact', dots: ['#4a8c6b', '#374151'] },
  ];

  toggle(section: string) { this.openAcc = this.openAcc === section ? '' : section; }
  selectImage(i: number) { this.selectedImageIdx = i; }
  selectColor(i: number) { this.selectedColorIdx = i; }

  constructor(
    private titleService: Title,
    private metaService: Meta,
    private cartService: CartService,
    private productService: ProductService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.titleService.setTitle('PICCOLLO - Loading backpack...');
  }

  ngOnInit() {
    this.isBrowser = typeof window !== 'undefined';

    // Reactive subscription to login state to dynamically toggle the review form
    this.authService.isLoggedIn$.subscribe(loggedIn => {
      this.isLoggedIn = loggedIn;
    });

    this.route.queryParams.subscribe(params => {
      const id = parseInt(params['id']);
      if (!isNaN(id)) {
        this.loadProductDetails(id);
        if (this.isBrowser) {
          this.loadReviews(id);
        }
      } else {
        // Fallback to product list
        this.router.navigate(['/products']);
      }
    });
  }

  loadProductDetails(id: number) {
    this.productService.getProductById(id).subscribe({
      next: (product) => {
        this.product = product;
        this.titleService.setTitle(`PICCOLLO - ${product.name}`);
        this.metaService.updateTag({ name: 'description', content: product.description });
        this.selectedImageIdx = 0;
        this.selectedColorIdx = 0;
      },
      error: (err) => {
        console.error('Error loading product details', err);
        this.router.navigate(['/products']);
      }
    });
  }

  loadReviews(productId: number) {
    this.loadingReviews = true;
    this.productService.getProductReviews(productId).subscribe({
      next: (reviews) => {
        this.reviewsList = reviews;
        this.loadingReviews = false;
      },
      error: (err) => {
        console.error('Error loading product reviews', err);
        this.loadingReviews = false;
      }
    });
  }

  submitReview() {
    if (!this.product) return;
    if (!this.newComment.trim()) {
      this.reviewError = 'Please enter a comment.';
      return;
    }
    this.submittingReview = true;
    this.reviewError = '';

    this.productService.submitReview(this.product.id, this.newRating, this.newComment).subscribe({
      next: (res) => {
        this.submittingReview = false;
        this.newComment = '';
        this.newRating = 5;

        // Reload reviews and product data (recalculates overall average/count on page)
        this.loadReviews(this.product!.id);
        this.loadProductDetails(this.product!.id);
      },
      error: (err) => {
        this.submittingReview = false;
        this.reviewError = err.error?.message || err.error?.error || 'An error occurred while submitting your review.';
        console.error('Error submitting review', err);
      }
    });
  }

  getInitials(name?: string): string {
    if (!name) return 'A';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 0) return 'A';
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
      return date.toLocaleDateString('en-GB', options); // e.g. "22 May 2026"
    } catch (e) {
      return dateStr;
    }
  }

  addToCart() {
    if (!this.product) return;
    this.cartService.addItem({
      id: this.product.id,
      name: this.product.name,
      img: this.product.img,
      price: this.product.price,
      original: this.product.original,
      color: this.colors[this.selectedColorIdx] || '#374151',
    });
  }

  checkoutNow() {
    this.addToCart();
    this.router.navigate(['/cart']);
  }
}
