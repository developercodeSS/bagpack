import { Component } from '@angular/core';
import { NgFor, NgIf, AsyncPipe, CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { CartService } from '../../shared/services/cart.service';
import { OrderService } from '../../shared/services/order.service';
import { forkJoin } from 'rxjs';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [NgFor, NgIf, AsyncPipe, CurrencyPipe, DecimalPipe, RouterLink],
  template: `
    <!-- Breadcrumb -->
    <div class="bg-brand-cream border-b border-brand-border">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-3 flex items-center gap-2">
        <a routerLink="/home" class="text-[12.5px] text-[#777] no-underline font-sans transition-colors duration-200 hover:text-brand-green">Home</a>
        <span class="text-[13px] text-[#aaa]">›</span>
        <span class="text-[12.5px] text-[#1a1a1a] font-sans font-medium">Cart</span>
      </div>
    </div>

    <section class="py-10 md:py-14 pb-16 md:pb-20">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">

        <!-- Page heading -->
        <div class="flex items-baseline gap-3 mb-7 md:mb-10">
          <h1 class="font-display text-[38px] md:text-[52px] tracking-[0.04em] text-[#111] leading-none">YOUR CART</h1>
          <span class="font-sans text-[13px] md:text-[14px] text-[#888]">({{ cart.count$ | async }} items)</span>
        </div>

        <ng-container *ngIf="(cart.items$ | async) as items">

          <!-- Empty state -->
          <div *ngIf="items.length === 0" class="flex flex-col items-center justify-center py-16 md:py-24 gap-6">
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#ccc" stroke-width="1.2" stroke-linecap="round">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            <p class="font-display text-[24px] md:text-[28px] tracking-[0.04em] text-[#bbb]">YOUR CART IS EMPTY</p>
            <a routerLink="/products"
               class="bg-brand-green text-white no-underline py-[13px] px-[40px] font-sans text-[14px] font-semibold rounded-lg transition-colors duration-200 hover:bg-brand-green-dark">
              Continue Shopping
            </a>
          </div>

          <!-- Cart content -->
          <div *ngIf="items.length > 0" class="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 md:gap-8 items-start">

            <!-- Items list -->
            <div class="flex flex-col gap-4">

              <!-- Column headers — hidden on mobile -->
              <div class="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_40px] gap-4 px-5 pb-2 border-b border-brand-border">
                <span class="font-sans text-[11.5px] font-semibold text-[#999] uppercase tracking-[0.08em]">Product</span>
                <span class="font-sans text-[11.5px] font-semibold text-[#999] uppercase tracking-[0.08em] text-center">Price</span>
                <span class="font-sans text-[11.5px] font-semibold text-[#999] uppercase tracking-[0.08em] text-center">Quantity</span>
                <span class="font-sans text-[11.5px] font-semibold text-[#999] uppercase tracking-[0.08em] text-right">Subtotal</span>
                <span></span>
              </div>

              <!-- Item rows -->
              <div *ngFor="let item of items; trackBy: trackById"
                   class="bg-white rounded-[16px] p-4 md:p-5 transition-shadow duration-200 hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)]">

                <!-- Desktop row layout -->
                <div class="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_40px] gap-4 items-center">
                  <!-- Product -->
                  <div class="flex items-center gap-4">
                    <div class="w-[88px] h-[88px] rounded-[12px] overflow-hidden bg-[#edeae2] shrink-0">
                      <img [src]="item.img" [alt]="item.name" class="w-full h-full object-cover">
                    </div>
                    <div>
                      <p class="font-sans text-[14px] font-semibold text-[#111] mb-1.5 leading-[1.35]">{{ item.name }}</p>
                      <div class="flex items-center gap-1.5">
                        <span class="w-[10px] h-[10px] rounded-full border border-[#00000015]" [style.background-color]="item.color"></span>
                        <span class="font-sans text-[12px] text-[#999]">Color</span>
                      </div>
                      <p class="font-sans text-[12px] text-[#bbb] mt-1">
                        <span class="line-through">{{ item.original | currency }}</span>
                        <span class="ml-1.5 text-[#3a7c55] font-medium">
                          {{ ((item.original - item.price) / item.original * 100) | number:'1.0-0' }}% off
                        </span>
                      </p>
                    </div>
                  </div>
                  <!-- Unit price -->
                  <div class="text-center">
                    <span class="font-sans text-[15px] font-semibold text-[#111]">{{ item.price | currency }}</span>
                  </div>
                  <!-- Quantity stepper -->
                  <div class="flex items-center justify-center">
                    <div class="flex items-center border border-brand-border rounded-lg overflow-hidden">
                      <button (click)="cart.updateQuantity(item.id, item.quantity - 1)"
                              class="w-8 h-9 flex items-center justify-center bg-transparent border-0 cursor-pointer text-[#555] font-sans text-[16px] transition-colors duration-150 hover:bg-brand-tint hover:text-brand-green">
                        −
                      </button>
                      <span class="w-9 h-9 flex items-center justify-center font-sans text-[14px] font-semibold text-[#111] border-x border-brand-border">
                        {{ item.quantity }}
                      </span>
                      <button (click)="cart.updateQuantity(item.id, item.quantity + 1)"
                              class="w-8 h-9 flex items-center justify-center bg-transparent border-0 cursor-pointer text-[#555] font-sans text-[16px] transition-colors duration-150 hover:bg-brand-tint hover:text-brand-green">
                        +
                      </button>
                    </div>
                  </div>
                  <!-- Line subtotal -->
                  <div class="text-right">
                    <span class="font-sans text-[15px] font-bold text-[#111]">{{ (item.price * item.quantity) | currency }}</span>
                  </div>
                  <!-- Remove -->
                  <div class="flex justify-center">
                    <button (click)="cart.removeItem(item.id)"
                            class="w-7 h-7 flex items-center justify-center rounded-full bg-transparent border border-brand-border text-[#bbb] cursor-pointer transition-all duration-150 hover:border-red-300 hover:text-red-400 hover:bg-red-50">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                        <path d="M18 6L6 18M6 6l12 12"/>
                      </svg>
                    </button>
                  </div>
                </div>

                <!-- Mobile card layout -->
                <div class="md:hidden flex gap-3">
                  <div class="w-[80px] h-[80px] rounded-[10px] overflow-hidden bg-[#edeae2] shrink-0">
                    <img [src]="item.img" [alt]="item.name" class="w-full h-full object-cover">
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-start gap-2">
                      <p class="font-sans text-[13px] font-semibold text-[#111] leading-[1.35]">{{ item.name }}</p>
                      <button (click)="cart.removeItem(item.id)"
                              class="w-6 h-6 flex items-center justify-center rounded-full bg-transparent border border-brand-border text-[#bbb] cursor-pointer shrink-0 transition-all duration-150 hover:border-red-300 hover:text-red-400">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                          <path d="M18 6L6 18M6 6l12 12"/>
                        </svg>
                      </button>
                    </div>
                    <p class="font-sans text-[12px] text-[#bbb] mt-0.5">
                      <span class="line-through">{{ item.original | currency }}</span>
                      <span class="ml-1 text-[#3a7c55] font-medium">{{ ((item.original - item.price) / item.original * 100) | number:'1.0-0' }}% off</span>
                    </p>
                    <div class="flex items-center justify-between mt-2">
                      <div class="flex items-center border border-brand-border rounded-lg overflow-hidden">
                        <button (click)="cart.updateQuantity(item.id, item.quantity - 1)"
                                class="w-7 h-8 flex items-center justify-center bg-transparent border-0 cursor-pointer text-[#555] font-sans text-[15px]">
                          −
                        </button>
                        <span class="w-8 h-8 flex items-center justify-center font-sans text-[13px] font-semibold text-[#111] border-x border-brand-border">
                          {{ item.quantity }}
                        </span>
                        <button (click)="cart.updateQuantity(item.id, item.quantity + 1)"
                                class="w-7 h-8 flex items-center justify-center bg-transparent border-0 cursor-pointer text-[#555] font-sans text-[15px]">
                          +
                        </button>
                      </div>
                      <span class="font-sans text-[14px] font-bold text-[#111]">{{ (item.price * item.quantity) | currency }}</span>
                    </div>
                  </div>
                </div>

              </div>

              <!-- Actions row -->
              <div class="flex items-center justify-between pt-2">
                <a routerLink="/products"
                   class="flex items-center gap-2 font-sans text-[13px] md:text-[13.5px] text-brand-green no-underline font-medium transition-opacity duration-200 hover:opacity-70">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <path d="M19 12H5M5 12l7-7M5 12l7 7"/>
                  </svg>
                  Continue Shopping
                </a>
                <button (click)="cart.clearCart()"
                        class="font-sans text-[13px] text-[#aaa] bg-transparent border-0 cursor-pointer transition-colors duration-200 hover:text-red-400">
                  Clear Cart
                </button>
              </div>
            </div>

            <!-- Order Summary -->
            <div class="lg:sticky lg:top-[80px]">
              <div class="bg-white rounded-[18px] md:rounded-[20px] p-5 md:p-7">
                <h2 class="font-display text-[20px] md:text-[22px] tracking-[0.05em] text-[#111] mb-5 md:mb-6">ORDER SUMMARY</h2>

                <ng-container *ngIf="(cart.subtotal$ | async) as subtotal">

                  <div class="flex flex-col gap-3 md:gap-3.5 mb-4 md:mb-5">
                    <div class="flex justify-between items-center">
                      <span class="font-sans text-[13.5px] text-[#666]">Subtotal</span>
                      <span class="font-sans text-[14px] font-semibold text-[#111]">{{ subtotal | currency }}</span>
                    </div>
                    <div class="flex justify-between items-center">
                      <span class="font-sans text-[13.5px] text-[#666]">Shipping</span>
                      <span *ngIf="getShipping(subtotal) === 0"
                            class="font-sans text-[13.5px] font-semibold text-[#3a7c55]">FREE</span>
                      <span *ngIf="getShipping(subtotal) > 0"
                            class="font-sans text-[14px] font-semibold text-[#111]">{{ getShipping(subtotal) | currency }}</span>
                    </div>
                    <div *ngIf="getShipping(subtotal) > 0"
                         class="flex items-center gap-1.5 bg-brand-tint rounded-lg px-3 py-2.5">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#3a7c55" stroke-width="2" stroke-linecap="round">
                        <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
                      </svg>
                      <span class="font-sans text-[12px] text-[#3a7c55]">
                        Add <strong>{{ (100 - subtotal) | currency }}</strong> more for free shipping
                      </span>
                    </div>
                    <div class="flex justify-between items-center">
                      <span class="font-sans text-[13.5px] text-[#666]">Discount</span>
                      <span class="font-sans text-[13.5px] font-semibold text-brand-gold">Applied at checkout</span>
                    </div>
                  </div>

                  <div class="border-t border-brand-border pt-4 mb-5 md:mb-6">
                    <div class="flex justify-between items-center">
                      <span class="font-sans text-[15px] font-bold text-[#111]">Total</span>
                      <span class="font-display text-[24px] md:text-[26px] tracking-[0.03em] text-[#111]">
                        {{ (subtotal + getShipping(subtotal)) | currency }}
                      </span>
                    </div>
                  </div>

                  <button (click)="proceedToCheckout()" class="w-full py-[14px] md:py-[15px] bg-brand-green text-white font-sans text-[14px] font-semibold rounded-xl cursor-pointer border-0 transition-colors duration-200 hover:bg-brand-green-dark mb-3">
                    Proceed to Checkout
                  </button>

                  <a routerLink="/products"
                     class="block text-center font-sans text-[13px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">
                    or Continue Shopping
                  </a>

                  <!-- Trust badges -->
                  <div class="mt-5 md:mt-6 pt-4 md:pt-5 border-t border-brand-border flex justify-around">
                    <div class="flex flex-col items-center gap-1.5">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9aaa98" stroke-width="1.5" stroke-linecap="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                      </svg>
                      <span class="font-sans text-[10.5px] text-[#aaa] text-center">Secure<br>Payment</span>
                    </div>
                    <div class="flex flex-col items-center gap-1.5">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9aaa98" stroke-width="1.5" stroke-linecap="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                      </svg>
                      <span class="font-sans text-[10.5px] text-[#aaa] text-center">Free<br>Returns</span>
                    </div>
                    <div class="flex flex-col items-center gap-1.5">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9aaa98" stroke-width="1.5" stroke-linecap="round">
                        <rect x="1" y="3" width="15" height="13"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
                      </svg>
                      <span class="font-sans text-[10.5px] text-[#aaa] text-center">Fast<br>Delivery</span>
                    </div>
                  </div>

                </ng-container>
              </div>
            </div>

          </div>

        </ng-container>
      </div>
    </section>

    <!-- You May Also Like -->
    <section class="py-10 md:py-14 pb-16 md:pb-20 border-t border-brand-border">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">
        <h2 class="font-display text-[24px] md:text-[30px] tracking-[0.05em] text-[#1a1a1a] mb-7 md:mb-9">YOU MAY ALSO LIKE</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-[18px]">
          <div *ngFor="let p of suggestions"
               class="bg-white rounded-[14px] md:rounded-[16px] overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-1.5 hover:shadow-[0_14px_36px_rgba(0,0,0,0.09)]">
            <div class="flex items-center justify-center min-h-[180px] md:min-h-[200px] overflow-hidden">
              <img [src]="p.img" [alt]="p.name" class="w-full h-[180px] md:h-[200px] object-cover">
            </div>
            <div class="px-4 md:px-5 pt-3.5 md:pt-4 pb-4 md:pb-5">
              <p class="text-[13.5px] md:text-[14px] font-semibold text-[#111] mb-2">{{ p.name }}</p>
              <div class="flex gap-[5px] mb-2.5">
                <span *ngFor="let d of p.dots" class="w-[9px] h-[9px] rounded-full" [style.background-color]="d"></span>
              </div>
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="text-[12px] text-[#aaa] line-through">{{ p.original | currency }}</span>
                  <span class="text-[15px] font-bold text-[#111]">{{ p.price | currency }}</span>
                </div>
                <button (click)="addSuggestion(p)"
                        class="text-[12px] font-semibold text-brand-green border border-brand-green bg-transparent px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-200 hover:bg-brand-green hover:text-white">
                  + Add
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class CartComponent {
  suggestions = [
    {
      id: 3,
      name: 'Executive Laptop Bag',
      img: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?w=600&h=400&fit=crop&auto=format&q=80',
      price: 185,
      original: 240,
      color: '#374151',
      dots: ['#374151', '#9ca3af', '#b8956a'],
    },
    {
      id: 4,
      name: 'Sport Sling Compact',
      img: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&h=400&fit=crop&auto=format&q=80',
      price: 95,
      original: 130,
      color: '#1c3829',
      dots: ['#1c3829', '#e74c3c', '#3498db'],
    },
    {
      id: 5,
      name: 'Campus Everyday Pack',
      img: 'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=600&h=400&fit=crop&auto=format&q=80',
      price: 110,
      original: 145,
      color: '#7ba3be',
      dots: ['#7ba3be', '#7b5ea8', '#374151'],
    },
  ];

  constructor(
    readonly cart: CartService,
    private titleService: Title,
    private metaService: Meta,
    private router: Router,
    private orderService: OrderService
  ) {
    this.titleService.setTitle('Cart | PICCOLLO');
    this.metaService.updateTag({ name: 'description', content: 'Review your PICCOLLO cart and proceed to checkout.' });
  }

  getShipping(subtotal: number): number {
    return subtotal >= 100 ? 0 : 9.99;
  }

  trackById(_: number, item: { id: number }) {
    return item.id;
  }

  addSuggestion(p: typeof this.suggestions[0]) {
    this.cart.addItem(p);
  }

  proceedToCheckout() {
    this.router.navigate(['/checkout']);
  }
}
