import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf, AsyncPipe, CurrencyPipe } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Title, Meta } from '@angular/platform-browser';
import { forkJoin, of } from 'rxjs';
import { take, catchError } from 'rxjs/operators';

import { CartService, CartItem } from '../../shared/services/cart.service';
import { AddressService, Address } from '../../shared/services/address.service';
import { OrderService } from '../../shared/services/order.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [NgFor, NgIf, AsyncPipe, CurrencyPipe, RouterLink, FormsModule],
  template: `
    <!-- Breadcrumb -->
    <div class="bg-brand-cream border-b border-brand-border">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-3 flex items-center gap-2">
        <a routerLink="/home" class="text-[12.5px] text-[#777] no-underline font-sans transition-colors duration-200 hover:text-brand-green">Home</a>
        <span class="text-[13px] text-[#aaa]">›</span>
        <a routerLink="/cart" class="text-[12.5px] text-[#777] no-underline font-sans transition-colors duration-200 hover:text-brand-green">Cart</a>
        <span class="text-[13px] text-[#aaa]">›</span>
        <span class="text-[12.5px] text-[#1a1a1a] font-sans font-medium">Checkout</span>
      </div>
    </div>

    <section class="py-10 md:py-14 pb-16 md:pb-20 bg-brand-cream/30 min-h-screen">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">

        <!-- Page Heading -->
        <div class="flex items-baseline gap-3 mb-8 md:mb-10">
          <h1 class="font-display text-[38px] md:text-[52px] tracking-[0.04em] text-[#111] leading-none">CHECKOUT</h1>
          <span class="font-sans text-[13px] md:text-[14px] text-[#888]">({{ cart.count$ | async }} items)</span>
        </div>

        <ng-container *ngIf="(cart.items$ | async) as items">
          <!-- Empty Cart Checkout Redirect -->
          <div *ngIf="items.length === 0" class="flex flex-col items-center justify-center py-16 md:py-24 gap-6 bg-white rounded-2xl border border-brand-border p-8">
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#ccc" stroke-width="1.2" stroke-linecap="round">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            <p class="font-display text-[24px] md:text-[28px] tracking-[0.04em] text-[#bbb]">YOUR CART IS EMPTY</p>
            <p class="font-sans text-[14px] text-[#888] -mt-3">You must add items to your cart before proceeding to checkout.</p>
            <a routerLink="/products"
               class="bg-brand-green text-white no-underline py-[13px] px-[40px] font-sans text-[14px] font-semibold rounded-lg transition-colors duration-200 hover:bg-brand-green-dark">
              Explore Products
            </a>
          </div>

          <!-- Checkout Content -->
          <div *ngIf="items.length > 0" class="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 md:gap-10 items-start">
            
            <!-- Left Column: Address and Payment Selection -->
            <div class="flex flex-col gap-8 md:gap-10">

              <!-- ════ SHIPPING ADDRESS SECTION ════ -->
              <div class="bg-white rounded-2xl p-6 md:p-8 border border-brand-border/60 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
                <div class="flex items-center justify-between border-b border-brand-border/60 pb-4 mb-6">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-full bg-brand-green/5 text-brand-green flex items-center justify-center font-display text-[15px] font-bold">1</span>
                    <h2 class="font-display text-[20px] md:text-[22px] tracking-[0.04em] text-[#111]">Shipping Address</h2>
                  </div>
                  <button *ngIf="addresses.length > 0" 
                          (click)="toggleNewAddressForm()" 
                          class="font-sans text-[13px] font-semibold text-brand-green hover:opacity-75 transition-opacity bg-transparent border-0 cursor-pointer flex items-center gap-1">
                    <span class="text-[16px]">{{ showNewAddressForm ? '✕' : '+' }}</span> 
                    {{ showNewAddressForm ? 'Cancel' : 'Add New' }}
                  </button>
                </div>

                <!-- Addresses Loading Skeleton -->
                <div *ngIf="addressLoading" class="flex flex-col gap-3">
                  <div class="h-[100px] bg-brand-border/40 rounded-xl animate-pulse"></div>
                  <div class="h-[100px] bg-brand-border/40 rounded-xl animate-pulse"></div>
                </div>

                <!-- Saved Addresses Grid -->
                <div *ngIf="!addressLoading && addresses.length > 0 && !showNewAddressForm" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div *ngFor="let addr of addresses" 
                       (click)="selectAddress(addr.id)"
                       [class.checkout-active-card]="selectedAddressId === addr.id"
                       class="border border-brand-border rounded-xl p-4 cursor-pointer transition-all duration-200 hover:border-brand-green hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] relative">
                    
                    <div class="flex justify-between items-start mb-2">
                      <span class="font-sans text-[12px] font-bold uppercase tracking-wider text-brand-green px-2 py-0.5 bg-brand-green/5 rounded">
                        {{ addr.label }}
                      </span>
                      <span *ngIf="addr.default" class="font-sans text-[10px] font-medium text-[#aaa] uppercase tracking-wider">
                        Default
                      </span>
                    </div>

                    <p class="font-sans text-[14px] font-semibold text-[#111] mb-1">{{ addr.street }}</p>
                    <p class="font-sans text-[13px] text-[#666] leading-relaxed">
                      {{ addr.city }}, {{ addr.state }} {{ addr.zip }}
                    </p>
                    <p class="font-sans text-[13px] text-[#999] mt-0.5">{{ addr.country }}</p>

                    <!-- Selected Indicator Checkmark -->
                    <div *ngIf="selectedAddressId === addr.id" 
                         class="absolute bottom-3 right-3 w-5 h-5 rounded-full bg-brand-green text-white flex items-center justify-center shadow-sm animate-scaleIn">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    </div>
                  </div>
                </div>

                <!-- No Saved Address State or Form Active -->
                <div *ngIf="!addressLoading && (addresses.length === 0 || showNewAddressForm)" 
                     class="bg-brand-cream/35 border border-brand-border rounded-xl p-5 md:p-6">
                  
                  <div class="mb-4">
                    <h3 class="font-display text-[16px] text-[#111] tracking-[0.02em]">
                      {{ addresses.length === 0 ? 'Create Shipping Address' : 'Add New Shipping Address' }}
                    </h3>
                    <p class="font-sans text-[12.5px] text-[#888] mt-0.5">Please enter the delivery destination detail below.</p>
                  </div>

                  <form #addressForm="ngForm" (ngSubmit)="saveAddress()" class="flex flex-col gap-4">
                    <div class="grid grid-cols-2 gap-4">
                      <!-- Label -->
                      <div class="flex flex-col gap-1.5 col-span-2">
                        <label class="font-sans text-[11px] font-bold text-[#666] uppercase tracking-wider">Address Label</label>
                        <input type="text" name="label" [(ngModel)]="newAddress.label" required placeholder="e.g. Home, Office" 
                               class="px-3.5 py-2.5 rounded-lg border border-brand-border font-sans text-[13.5px] text-[#111] bg-white outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green/10 transition-all">
                      </div>
                    </div>

                    <!-- Street -->
                    <div class="flex flex-col gap-1.5">
                      <label class="font-sans text-[11px] font-bold text-[#666] uppercase tracking-wider">Street Address</label>
                      <input type="text" name="street" [(ngModel)]="newAddress.street" required placeholder="Street name, apartment, suite" 
                             class="px-3.5 py-2.5 rounded-lg border border-brand-border font-sans text-[13.5px] text-[#111] bg-white outline-none focus:border-brand-green transition-all">
                    </div>

                    <div class="grid grid-cols-3 gap-3">
                      <!-- City -->
                      <div class="flex flex-col gap-1.5 col-span-3 sm:col-span-1">
                        <label class="font-sans text-[11px] font-bold text-[#666] uppercase tracking-wider">City</label>
                        <input type="text" name="city" [(ngModel)]="newAddress.city" required placeholder="e.g. San Jose" 
                               class="px-3.5 py-2.5 rounded-lg border border-brand-border font-sans text-[13.5px] text-[#111] bg-white outline-none focus:border-brand-green transition-all">
                      </div>
                      <!-- State -->
                      <div class="flex flex-col gap-1.5 col-span-3 sm:col-span-1">
                        <label class="font-sans text-[11px] font-bold text-[#666] uppercase tracking-wider">State / Prov</label>
                        <input type="text" name="state" [(ngModel)]="newAddress.state" required placeholder="e.g. CA" 
                               class="px-3.5 py-2.5 rounded-lg border border-brand-border font-sans text-[13.5px] text-[#111] bg-white outline-none focus:border-brand-green transition-all">
                      </div>
                      <!-- ZIP -->
                      <div class="flex flex-col gap-1.5 col-span-3 sm:col-span-1">
                        <label class="font-sans text-[11px] font-bold text-[#666] uppercase tracking-wider">ZIP / Postal</label>
                        <input type="text" name="zip" [(ngModel)]="newAddress.zip" required placeholder="e.g. 95112" 
                               class="px-3.5 py-2.5 rounded-lg border border-brand-border font-sans text-[13.5px] text-[#111] bg-white outline-none focus:border-brand-green transition-all">
                      </div>
                    </div>

                    <div class="flex justify-end gap-3 mt-2">
                      <button *ngIf="addresses.length > 0" type="button" (click)="toggleNewAddressForm()" 
                              class="px-4 py-2 font-sans text-[13px] font-semibold text-[#666] border border-brand-border rounded-lg bg-transparent hover:bg-brand-cream cursor-pointer transition-colors duration-200">
                        Cancel
                      </button>
                      <button type="submit" [disabled]="addressForm.invalid || submitting"
                              class="px-5 py-2.5 font-sans text-[13px] font-semibold text-white bg-brand-green disabled:opacity-50 disabled:cursor-not-allowed rounded-lg hover:bg-brand-green-dark cursor-pointer transition-colors duration-200">
                        Save Address
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              <!-- ════ PAYMENT OPTION SECTION ════ -->
              <div class="bg-white rounded-2xl p-6 md:p-8 border border-brand-border/60 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
                <div class="border-b border-brand-border/60 pb-4 mb-6">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-full bg-brand-green/5 text-brand-green flex items-center justify-center font-display text-[15px] font-bold">2</span>
                    <h2 class="font-display text-[20px] md:text-[22px] tracking-[0.04em] text-[#111]">Payment Method</h2>
                  </div>
                </div>

                <!-- Payment Selectors -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <!-- Card Option -->
                  <div (click)="setPaymentMethod('card')"
                       [class.checkout-active-card]="paymentMethod === 'card'"
                       class="border border-brand-border rounded-xl p-4 flex items-start gap-3.5 cursor-pointer transition-all duration-200 hover:border-brand-green hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
                    <div class="mt-0.5 w-4 h-4 rounded-full border-2 border-brand-border flex items-center justify-center"
                         [class.border-brand-green]="paymentMethod === 'card'">
                      <div *ngIf="paymentMethod === 'card'" class="w-2 h-2 rounded-full bg-brand-green"></div>
                    </div>
                    <div>
                      <h4 class="font-sans text-[14px] font-semibold text-[#111] mb-1">Credit / Debit Card</h4>
                      <p class="font-sans text-[12.5px] text-[#888] leading-relaxed">Pay securely with Visa, Mastercard, AMEX, or Discover.</p>
                    </div>
                  </div>

                  <!-- COD Option -->
                  <div (click)="setPaymentMethod('cod')"
                       [class.checkout-active-card]="paymentMethod === 'cod'"
                       class="border border-brand-border rounded-xl p-4 flex items-start gap-3.5 cursor-pointer transition-all duration-200 hover:border-brand-green hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
                    <div class="mt-0.5 w-4 h-4 rounded-full border-2 border-brand-border flex items-center justify-center"
                         [class.border-brand-green]="paymentMethod === 'cod'">
                      <div *ngIf="paymentMethod === 'cod'" class="w-2 h-2 rounded-full bg-brand-green"></div>
                    </div>
                    <div>
                      <h4 class="font-sans text-[14px] font-semibold text-[#111] mb-1">Cash on Delivery (COD)</h4>
                      <p class="font-sans text-[12.5px] text-[#888] leading-relaxed">Pay in cash directly to our carrier upon order delivery.</p>
                    </div>
                  </div>
                </div>

                <!-- Credit Card Details Form -->
                <div *ngIf="paymentMethod === 'card'" 
                     class="bg-brand-cream/35 border border-brand-border rounded-xl p-5 md:p-6 animate-fadeIn">
                  
                  <div class="flex items-center justify-between mb-5">
                    <h3 class="font-display text-[15px] text-[#111] uppercase tracking-[0.02em]">Card Specifications</h3>
                    <div class="flex gap-1.5 opacity-60">
                      <span class="font-sans text-[10px] font-bold px-1.5 py-0.5 border border-brand-border bg-white rounded uppercase tracking-wide">Visa</span>
                      <span class="font-sans text-[10px] font-bold px-1.5 py-0.5 border border-brand-border bg-white rounded uppercase tracking-wide">Master</span>
                      <span class="font-sans text-[10px] font-bold px-1.5 py-0.5 border border-brand-border bg-white rounded uppercase tracking-wide">Amex</span>
                    </div>
                  </div>

                  <form #cardForm="ngForm" class="flex flex-col gap-4">
                    <!-- Cardholder Name -->
                    <div class="flex flex-col gap-1.5">
                      <label class="font-sans text-[11px] font-bold text-[#666] uppercase tracking-wider">Cardholder Name</label>
                      <input type="text" name="cardholder" [(ngModel)]="cardDetails.name" required placeholder="e.g. Johnathan Doe" 
                             class="px-3.5 py-2.5 rounded-lg border border-brand-border font-sans text-[13.5px] text-[#111] bg-white outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green/10 transition-all">
                    </div>

                    <!-- Card Number -->
                    <div class="flex flex-col gap-1.5">
                      <label class="font-sans text-[11px] font-bold text-[#666] uppercase tracking-wider">Card Number</label>
                      <div class="relative">
                        <input type="text" name="cardnumber" [(ngModel)]="cardDetails.number" required
                               (input)="formatCardNumber($event)" maxlength="19" placeholder="0000 0000 0000 0000" 
                               class="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-brand-border font-sans text-[13.5px] text-[#111] bg-white outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green/10 transition-all">
                        <div class="absolute right-3.5 top-1/2 -translate-y-1/2 opacity-30">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                            <line x1="1" y1="10" x2="23" y2="10"/>
                          </svg>
                        </div>
                      </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                      <!-- Expiry Date -->
                      <div class="flex flex-col gap-1.5">
                        <label class="font-sans text-[11px] font-bold text-[#666] uppercase tracking-wider">Expiration Date</label>
                        <input type="text" name="cardexpiry" [(ngModel)]="cardDetails.expiry" required
                               (input)="formatExpiry($event)" maxlength="5" placeholder="MM/YY" 
                               class="px-3.5 py-2.5 rounded-lg border border-brand-border font-sans text-[13.5px] text-[#111] bg-white outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green/10 transition-all text-center">
                      </div>

                      <!-- CVV -->
                      <div class="flex flex-col gap-1.5">
                        <label class="font-sans text-[11px] font-bold text-[#666] uppercase tracking-wider">CVV Code</label>
                        <input type="password" name="cardcvv" [(ngModel)]="cardDetails.cvv" required maxlength="4" placeholder="•••" 
                               class="px-3.5 py-2.5 rounded-lg border border-brand-border font-sans text-[13.5px] text-[#111] bg-white outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green/10 transition-all text-center tracking-[0.2em]">
                      </div>
                    </div>
                  </form>
                </div>

                <!-- Cash on Delivery Info Message -->
                <div *ngIf="paymentMethod === 'cod'" 
                     class="bg-brand-tint/10 border border-brand-green/20 rounded-xl p-5 flex gap-3.5 animate-fadeIn">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="2" stroke-linecap="round" class="shrink-0 mt-0.5">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="16" x2="12" y2="12"/>
                    <line x1="12" y1="8" x2="12.01" y2="8"/>
                  </svg>
                  <div>
                    <h4 class="font-sans text-[13.5px] font-bold text-brand-green uppercase tracking-wider mb-1">Cash on Delivery Notice</h4>
                    <p class="font-sans text-[12.5px] text-brand-green/80 leading-relaxed">
                      You will pay our courier partner in **Cash** or via **Local Mobile Transfer** once they physically deliver your backpacks. Please ensure you have the exact cash amount ready at your delivery location.
                    </p>
                  </div>
                </div>
              </div>

            </div>

            <!-- Right Column: Order Summary (Sticky) -->
            <div class="lg:sticky lg:top-[80px] flex flex-col gap-5">
              <div class="bg-white rounded-2xl p-6 md:p-7 border border-brand-border/60 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
                <h2 class="font-display text-[20px] md:text-[22px] tracking-[0.05em] text-[#111] mb-5 border-b border-brand-border/60 pb-3">Order Summary</h2>

                <!-- Items Row Previews -->
                <div class="flex flex-col gap-4 max-h-[220px] overflow-y-auto mb-5 pr-1 border-b border-brand-border/60 pb-5">
                  <div *ngFor="let item of items" class="flex gap-3 items-center">
                    <div class="w-12 h-12 rounded-lg bg-brand-cream border border-brand-border overflow-hidden shrink-0">
                      <img [src]="item.img" [alt]="item.name" class="w-full h-full object-cover">
                    </div>
                    <div class="min-w-0 flex-1">
                      <p class="font-sans text-[12.5px] font-semibold text-[#111] truncate">{{ item.name }}</p>
                      <div class="flex items-center gap-2 mt-0.5">
                        <span class="font-sans text-[11px] text-[#888]">{{ item.quantity }}x</span>
                        <span class="font-sans text-[11px] text-brand-gold font-medium">{{ item.price | currency }}</span>
                        <span class="w-2.5 h-2.5 rounded-full border border-black/5" [style.background-color]="item.color"></span>
                      </div>
                    </div>
                    <span class="font-sans text-[13px] font-bold text-[#111] shrink-0 ml-auto">
                      {{ (item.price * item.quantity) | currency }}
                    </span>
                  </div>
                </div>

                <!-- Price Figures -->
                <ng-container *ngIf="(cart.subtotal$ | async) as subtotal">
                  <!-- Coupon Input Field -->
                  <div class="mb-5 border-b border-brand-border/60 pb-5">
                    <label class="block font-sans text-[11px] font-bold text-[#666] uppercase tracking-wider mb-2">Have a coupon code?</label>
                    <div class="flex gap-2">
                      <input type="text" [(ngModel)]="couponCodeInput" [disabled]="appliedCoupon" placeholder="Enter coupon code" 
                             class="flex-1 px-3 py-2 rounded-lg border border-brand-border font-sans text-[13.5px] text-[#111] bg-white outline-none focus:border-brand-green uppercase font-mono tracking-wider disabled:bg-gray-50 disabled:text-gray-500">
                      <button *ngIf="!appliedCoupon" (click)="applyCoupon(subtotal)" [disabled]="!couponCodeInput || checkingCoupon"
                              class="px-4 py-2 bg-brand-green hover:bg-brand-green-dark text-white font-sans text-[12.5px] font-semibold rounded-lg border-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        {{ checkingCoupon ? 'Checking...' : 'Apply' }}
                      </button>
                      <button *ngIf="appliedCoupon" (click)="removeCoupon()"
                              class="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-sans text-[12.5px] font-semibold rounded-lg border-0 cursor-pointer">
                        Remove
                      </button>
                    </div>
                    <p *ngIf="couponError" class="text-rose-600 text-[11px] font-semibold mt-1.5 uppercase tracking-wide">
                      ⚠️ {{ couponError }}
                    </p>
                    <p *ngIf="appliedCoupon" class="text-emerald-700 text-[11px] font-semibold mt-1.5 uppercase tracking-wide">
                      ✓ Code {{ appliedCoupon.code }} applied! (-{{ discountAmount | currency }})
                    </p>
                  </div>

                  <div class="flex flex-col gap-3 mb-5">
                    <div class="flex justify-between items-center">
                      <span class="font-sans text-[13.5px] text-[#666]">Subtotal</span>
                      <span class="font-sans text-[14px] font-semibold text-[#111]">{{ subtotal | currency }}</span>
                    </div>
                    <div *ngIf="appliedCoupon" class="flex justify-between items-center text-emerald-700 font-semibold animate-fadeIn">
                      <span class="font-sans text-[13.5px]">Discount ({{ appliedCoupon.code }})</span>
                      <span class="font-sans text-[14px]">-{{ discountAmount | currency }}</span>
                    </div>
                    <div class="flex justify-between items-center">
                      <span class="font-sans text-[13.5px] text-[#666]">Shipping</span>
                      <span *ngIf="getShipping(subtotal) === 0" class="font-sans text-[13.5px] font-semibold text-[#3a7c55]">FREE</span>
                      <span *ngIf="getShipping(subtotal) > 0" class="font-sans text-[14px] font-semibold text-[#111]">{{ getShipping(subtotal) | currency }}</span>
                    </div>
                    <div class="flex justify-between items-center">
                      <span class="font-sans text-[13.5px] text-[#666]">Estimated Tax (10%)</span>
                      <span class="font-sans text-[14px] font-semibold text-[#111]">{{ getTax(subtotal) | currency }}</span>
                    </div>
                  </div>

                  <!-- Divider and Final Price -->
                  <div class="border-t border-brand-border/60 pt-4 mb-6">
                    <div class="flex justify-between items-center">
                      <span class="font-sans text-[15px] font-bold text-[#111]">Total due</span>
                      <span class="font-display text-[24px] md:text-[26px] tracking-[0.03em] text-[#111] font-bold">
                        {{ getTotal(subtotal) | currency }}
                      </span>
                    </div>
                  </div>

                  <!-- Checkout Submission Button -->
                  <button (click)="placeOrder()" 
                          [disabled]="submitting || !selectedAddressId || (paymentMethod === 'card' && (!cardDetails.name || !cardDetails.number || !cardDetails.expiry || !cardDetails.cvv))"
                          class="w-full py-[14px] md:py-[15px] bg-brand-green text-white font-sans text-[14.5px] font-semibold rounded-xl cursor-pointer border-0 transition-all duration-200 hover:bg-brand-green-dark disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    
                    <!-- Spinning indicator -->
                    <svg *ngIf="submitting" class="animate-spin h-4.5 w-4.5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>

                    <span>{{ submitting ? 'Processing Order...' : 'Place Order' }}</span>
                  </button>

                  <p *ngIf="!selectedAddressId" class="text-center font-sans text-[11px] text-red-500 font-semibold tracking-wide mt-2.5 uppercase">
                    ⚠️ Select or create a shipping address first
                  </p>

                  <a routerLink="/cart"
                     class="block text-center font-sans text-[13px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green mt-3.5">
                    Return to Shopping Cart
                  </a>
                </ng-container>

                <!-- Trust badges -->
                <div class="mt-6 pt-5 border-t border-brand-border/60 flex justify-around opacity-60">
                  <div class="flex flex-col items-center gap-1">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9aaa98" stroke-width="2" stroke-linecap="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    </svg>
                    <span class="font-sans text-[9px] text-[#666] text-center font-semibold uppercase tracking-wide">100% Secure</span>
                  </div>
                  <div class="flex flex-col items-center gap-1">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9aaa98" stroke-width="2" stroke-linecap="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                    <span class="font-sans text-[9px] text-[#666] text-center font-semibold uppercase tracking-wide">Free Returns</span>
                  </div>
                  <div class="flex flex-col items-center gap-1">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9aaa98" stroke-width="2" stroke-linecap="round">
                      <rect x="1" y="3" width="15" height="13"/><path d="M16 8h4l3 3v5h-7V8z"/>
                    </svg>
                    <span class="font-sans text-[9px] text-[#666] text-center font-semibold uppercase tracking-wide">Eco Delivery</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </ng-container>

      </div>
    </section>
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.85); }
      to { opacity: 1; transform: scale(1); }
    }
    .animate-fadeIn {
      animation: fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .animate-scaleIn {
      animation: scaleIn 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.1) forwards;
    }
    .checkout-active-card {
      border-color: #1c3829 !important;
      background-color: rgba(28, 56, 41, 0.05) !important;
      box-shadow: 0 4px 20px rgba(28, 56, 41, 0.06) !important;
    }
  `]
})
export class CheckoutComponent implements OnInit {
  addresses: Address[] = [];
  selectedAddressId: string | null = null;
  paymentMethod: 'card' | 'cod' = 'card';
  showNewAddressForm = false;
  submitting = false;
  addressLoading = false;

  cardDetails = {
    name: '',
    number: '',
    expiry: '',
    cvv: ''
  };

  couponCodeInput = '';
  checkingCoupon = false;
  appliedCoupon: any = null;
  discountAmount = 0;
  couponError = '';

  newAddress = {
    label: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'India'
  };

  constructor(
    readonly cart: CartService,
    private titleService: Title,
    private metaService: Meta,
    private addressService: AddressService,
    private orderService: OrderService,
    private router: Router
  ) {
    this.titleService.setTitle('Checkout | PICCOLLO');
    this.metaService.updateTag({ name: 'description', content: 'Secure checkout page for selecting shipping address and payment options.' });
  }

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.loadAddresses();
    }
  }

  loadAddresses(): void {
    this.addressLoading = true;
    this.addressService.getAddresses()
      .pipe(
        catchError(err => {
          console.error('Error loading addresses:', err);
          return of([] as Address[]);
        })
      )
      .subscribe(res => {
        this.addresses = res;
        this.addressLoading = false;

        // Auto-select default address, or first address, if available
        if (this.addresses.length > 0) {
          const defaultAddr = this.addresses.find(a => a.default);
          this.selectedAddressId = defaultAddr ? defaultAddr.id : this.addresses[0].id;
        }
      });
  }

  selectAddress(id: string): void {
    this.selectedAddressId = id;
  }

  toggleNewAddressForm(): void {
    this.showNewAddressForm = !this.showNewAddressForm;
    if (this.showNewAddressForm) {
      // Reset form variables
      this.newAddress = {
        label: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        country: 'India'
      };
    }
  }

  saveAddress(): void {
    if (!this.newAddress.label || !this.newAddress.street || !this.newAddress.city || !this.newAddress.state || !this.newAddress.zip) {
      return;
    }

    this.submitting = true;
    this.addressService.createAddress(this.newAddress)
      .pipe(
        catchError(err => {
          console.error('Failed to create address:', err);
          alert('Error occurred saving your address. Please try again.');
          return of(null);
        })
      )
      .subscribe(res => {
        this.submitting = false;
        if (res) {
          this.showNewAddressForm = false;
          // Refresh list and select the newly created address
          this.addressService.getAddresses().subscribe(list => {
            this.addresses = list;
            // The response address object should have an ID, search for it
            const matched = this.addresses.find(a => a.street === this.newAddress.street && a.zip === this.newAddress.zip);
            if (matched) {
              this.selectedAddressId = matched.id;
            } else if (this.addresses.length > 0) {
              this.selectedAddressId = this.addresses[this.addresses.length - 1].id;
            }
          });
        }
      });
  }

  setPaymentMethod(method: 'card' | 'cod'): void {
    this.paymentMethod = method;
  }

  formatCardNumber(event: any): void {
    let input = event.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let formatted = '';
    for (let i = 0; i < input.length; i++) {
      if (i > 0 && i % 4 === 0) {
        formatted += ' ';
      }
      formatted += input[i];
    }
    this.cardDetails.number = formatted;
    event.target.value = formatted;
  }

  formatExpiry(event: any): void {
    let input = event.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let formatted = '';
    if (input.length > 0) {
      formatted = input.substring(0, 2);
      if (input.length > 2) {
        formatted += '/' + input.substring(2, 4);
      }
    }
    this.cardDetails.expiry = formatted;
    event.target.value = formatted;
  }

  getDiscountedSubtotal(subtotal: number): number {
    return Math.max(0, subtotal - this.discountAmount);
  }

  getShipping(subtotal: number): number {
    const calcSubtotal = this.getDiscountedSubtotal(subtotal);
    return calcSubtotal >= 100 ? 0 : 9.99;
  }

  getTax(subtotal: number): number {
    const calcSubtotal = this.getDiscountedSubtotal(subtotal);
    return Math.round(calcSubtotal * 0.1 * 100) / 100;
  }

  getTotal(subtotal: number): number {
    const calcSubtotal = this.getDiscountedSubtotal(subtotal);
    const shipping = this.getShipping(subtotal);
    const tax = this.getTax(subtotal);
    return Math.round((calcSubtotal + shipping + tax) * 100) / 100;
  }

  applyCoupon(subtotal: number): void {
    const code = this.couponCodeInput.trim().toUpperCase();
    if (!code) return;

    this.checkingCoupon = true;
    this.couponError = '';

    this.orderService.validateCoupon(code, subtotal).subscribe({
      next: (res) => {
        this.checkingCoupon = false;
        if (res.valid) {
          this.appliedCoupon = res.coupon;
          this.discountAmount = res.discount;
        } else {
          this.couponError = 'Coupon validation failed.';
        }
      },
      error: (err) => {
        this.checkingCoupon = false;
        this.couponError = err.error?.error || 'Invalid or expired coupon code.';
        console.error('Coupon validation error:', err);
      }
    });
  }

  removeCoupon(): void {
    this.appliedCoupon = null;
    this.discountAmount = 0;
    this.couponCodeInput = '';
    this.couponError = '';
  }

  placeOrder(): void {
    if (!this.selectedAddressId) return;

    if (this.paymentMethod === 'card') {
      if (!this.cardDetails.name || !this.cardDetails.number || !this.cardDetails.expiry || !this.cardDetails.cvv) {
        return;
      }
    }

    this.submitting = true;

    forkJoin({
      items: this.cart.items$.pipe(take(1)),
      subtotal: this.cart.subtotal$.pipe(take(1))
    }).subscribe({
      next: ({ items, subtotal }) => {
        if (items.length === 0) {
          this.submitting = false;
          return;
        }

        const shipping = this.getShipping(subtotal);
        const tax = this.getTax(subtotal);
        const total = this.getTotal(subtotal);

        const checkoutItems = items.map(i => ({
          productId: i.id,
          quantity: i.quantity,
          price: i.price,
          color: i.color
        }));

        const orderPayload: any = {
          subtotal,
          tax,
          shipping,
          total,
          items: checkoutItems
        };

        if (this.appliedCoupon) {
          orderPayload.couponCode = this.appliedCoupon.code;
        }

        this.orderService.createOrder(orderPayload).subscribe({
          next: (res) => {
            // Success! Refresh/clear the shopping cart representation
            this.cart.clearCart();
            this.submitting = false;
            // Route seamlessly to order tracking success page
            this.router.navigate(['/order', res.order.id]);
          },
          error: (err) => {
            console.error('Checkout failed:', err);
            this.submitting = false;
            alert(err.error?.error || 'Failed to place your order. Please check your credit card details or cart status.');
          }
        });
      },
      error: (err) => {
        console.error('Failed to resolve checkout cart states:', err);
        this.submitting = false;
      }
    });
  }
}
