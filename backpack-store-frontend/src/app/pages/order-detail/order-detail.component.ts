import { Component, OnInit } from '@angular/core';
import { NgClass, NgFor, NgIf, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../../shared/services/order.service';
import { AddressService } from '../../shared/services/address.service';

interface OrderItem {
  name: string;
  variant: string;
  qty: number;
  price: number;
  color: string;
}

interface TrackEvent {
  label: string;
  date: string;
  location: string;
  done: boolean;
}

interface OrderDetail {
  id: string;
  date: string;
  status: 'Delivered' | 'Processing' | 'Shipped' | 'Cancelled';
  items: OrderItem[];
  shipping: { street: string; city: string; state: string; zip: string; country: string };
  subtotal: number;
  shippingCost: number;
  tax: number;
  discount: number;
  total: number;
  couponCode?: string | null;
  tracking: string;
  carrier: string;
  estimatedDelivery: string;
  timeline: TrackEvent[];
}

const STEPS: TrackEvent['label'][] = ['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [NgClass, NgFor, NgIf, RouterLink, CurrencyPipe],
  template: `
    <div class="min-h-screen bg-brand-cream">

      <!-- ══ TOP BAR ══ -->
      <div class="bg-white border-b border-brand-border sticky top-0 z-40">
        <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-3.5 flex items-center gap-3">
          <a routerLink="/profile"
            class="flex items-center gap-1.5 font-sans text-[13px] text-[#666] no-underline hover:text-brand-green transition-colors duration-200 group">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" class="group-hover:-translate-x-0.5 transition-transform duration-200"><polyline points="15 18 9 12 15 6"/></svg>
            Orders
          </a>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ddd" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
          <span class="font-sans text-[13px] text-[#1a1a1a] font-semibold">{{ order?.id }}</span>
          <div class="ml-auto">
            <span *ngIf="order" class="text-[11px] font-semibold px-2.5 py-1 rounded-full" [ngClass]="statusClass(order.status)">{{ order.status }}</span>
          </div>
        </div>
      </div>

      <div *ngIf="order; else notFound" class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-8 md:py-10">

        <!-- ══ HEADER ══ -->
        <div class="mb-8">
          <div class="flex flex-wrap items-start gap-4 justify-between">
            <div>
              <h1 class="font-display text-[28px] md:text-[36px] tracking-[0.04em] text-[#1a1a1a] leading-tight font-bold">Order {{ order.id }}</h1>
              <p class="font-sans text-[13px] text-[#999] mt-1">Placed on {{ order.date }}</p>
            </div>
            <div class="flex gap-2.5 flex-wrap">
              <button *ngIf="!cancelled"
                class="flex items-center gap-2 font-sans text-[12.5px] font-semibold text-[#555] border border-brand-border px-4 py-2 rounded-lg hover:bg-brand-cream-dark hover:border-brand-green/40 transition-colors duration-200">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Invoice
              </button>
              <button *ngIf="delivered" routerLink="/products"
                class="flex items-center gap-2 font-sans text-[12.5px] font-semibold text-brand-green border border-brand-green px-4 py-2 rounded-lg hover:bg-brand-tint transition-colors duration-200">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>
                Reorder
              </button>
              <button *ngIf="active" (click)="cancelOrder()"
                class="flex items-center gap-2 font-sans text-[12.5px] font-semibold text-[#c0392b] border border-[#f5c6c6] px-4 py-2 rounded-lg hover:bg-red-50 transition-colors duration-200">
                Cancel Order
              </button>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">

          <!-- ══ LEFT COLUMN ══ -->
          <div class="flex flex-col gap-6">

            <!-- Order Progress Stepper -->
            <div *ngIf="!cancelled" class="bg-white border border-brand-border rounded-2xl p-6 md:p-8">
              <div class="flex items-center justify-between mb-6">
                <h2 class="font-display text-[20px] tracking-[0.04em] text-[#1a1a1a]">Tracking</h2>
                <div class="text-right">
                  <p class="font-sans text-[11px] text-[#bbb] tracking-wide uppercase">Carrier</p>
                  <p class="font-sans text-[13px] font-semibold text-[#555]">{{ order.carrier }}</p>
                </div>
              </div>

              <!-- Step bar (desktop) -->
              <div class="hidden sm:flex items-center mb-8">
                <ng-container *ngFor="let step of STEPS; let i = index; let last = last">
                  <div class="flex flex-col items-center gap-2 shrink-0">
                    <div class="w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors duration-200"
                      [ngClass]="isStepDone(i)
                        ? 'bg-brand-green border-brand-green text-white'
                        : isStepActive(i)
                          ? 'border-brand-green bg-white text-brand-green font-bold'
                          : 'border-brand-border bg-white text-[#ccc]'">
                      <svg *ngIf="isStepDone(i)" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                      <div *ngIf="!isStepDone(i)" class="w-2 h-2 rounded-full"
                        [ngClass]="isStepActive(i) ? 'bg-brand-green' : 'bg-[#ddd]'"></div>
                    </div>
                    <p class="font-sans text-[10.5px] font-semibold text-center max-w-[70px] leading-tight"
                      [ngClass]="isStepDone(i) || isStepActive(i) ? 'text-brand-green font-semibold' : 'text-[#ccc]'">
                      {{ step }}
                    </p>
                  </div>
                  <div *ngIf="!last" class="flex-1 h-[2px] mx-1 mt-[-18px]"
                    [ngClass]="isStepDone(i) ? 'bg-brand-green' : 'bg-brand-border'"></div>
                </ng-container>
              </div>

              <!-- Timeline list -->
              <div class="relative pl-6 border-l-2 border-brand-border/50 flex flex-col gap-0">
                <div *ngFor="let evt of order.timeline; let last = last"
                  class="relative pb-5" [class.pb-0]="last">
                  <!-- Dot -->
                  <div class="absolute -left-[25px] top-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center"
                    [ngClass]="evt.done
                      ? 'bg-brand-green border-brand-green'
                      : 'bg-white border-brand-border'">
                    <svg *ngIf="evt.done" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <div class="flex flex-wrap items-baseline gap-x-3">
                    <p class="font-sans text-[13.5px] font-semibold"
                      [ngClass]="evt.done ? 'text-[#1a1a1a]' : 'text-[#ccc]'">{{ evt.label }}</p>
                    <p class="font-sans text-[11.5px]"
                      [ngClass]="evt.done ? 'text-[#aaa]' : 'text-[#ddd]'">{{ evt.date }}</p>
                  </div>
                  <p *ngIf="evt.location && evt.done" class="font-sans text-[12px] text-[#bbb] mt-0.5">{{ evt.location }}</p>
                </div>
              </div>

              <!-- Tracking number -->
              <div *ngIf="order.tracking !== '—'" class="mt-6 pt-5 border-t border-brand-border flex items-center justify-between gap-4">
                <div>
                  <p class="font-sans text-[11px] text-[#bbb] tracking-wide uppercase mb-0.5">Tracking Number</p>
                  <p class="font-sans text-[13px] font-semibold text-[#555] tracking-wide">{{ order.tracking }}</p>
                </div>
                <button class="font-sans text-[12px] font-semibold text-brand-green border border-brand-green px-4 py-1.5 rounded-lg hover:bg-brand-tint transition-colors duration-200">
                  Track Package
                </button>
              </div>
            </div>

            <!-- Cancelled notice -->
            <div *ngIf="cancelled" class="bg-red-50 border border-[#fde8e8] rounded-2xl p-6 flex gap-4 items-start">
              <div class="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0 mt-0.5">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c0392b" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
              </div>
              <div>
                <p class="font-sans text-[14px] font-semibold text-[#c0392b]">Order Cancelled</p>
                <p class="font-sans text-[12.5px] text-[#e08080] mt-0.5">This order was cancelled. Any charges have been refunded to your original payment method within 3–5 business days.</p>
              </div>
            </div>

            <!-- Items -->
            <div class="bg-white border border-brand-border rounded-2xl overflow-hidden">
              <div class="px-6 py-5 border-b border-brand-border">
                <h2 class="font-display text-[20px] tracking-[0.04em] text-[#1a1a1a]">Items Ordered</h2>
              </div>
              <div class="divide-y divide-brand-border">
                <div *ngFor="let item of order.items" class="flex gap-4 p-5 sm:p-6">
                  <!-- Color swatch as product placeholder -->
                  <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-xl shrink-0 flex items-center justify-center relative overflow-hidden"
                    [style.backgroundColor]="item.color + '22'">
                    <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg" [style.backgroundColor]="item.color + 'cc'"></div>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="font-sans text-[14px] font-semibold text-[#1a1a1a]">{{ item.name }}</p>
                    <p class="font-sans text-[12.5px] text-[#999] mt-0.5">{{ item.variant }} &bull; Qty: {{ item.qty }}</p>
                    <div class="flex items-center justify-between mt-3 flex-wrap gap-2">
                      <a routerLink="/products"
                        class="font-sans text-[12px] font-semibold text-brand-green no-underline hover:underline transition-colors duration-200">
                        View Product &rarr;
                      </a>
                      <p class="font-sans text-[14px] font-semibold text-[#1a1a1a]">{{ item.price * item.qty | currency }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- ══ RIGHT COLUMN ══ -->
          <div class="flex flex-col gap-6">

            <!-- Order Summary -->
            <div class="bg-white border border-brand-border rounded-2xl overflow-hidden">
              <div class="px-5 py-4 border-b border-brand-border">
                <h2 class="font-display text-[20px] tracking-[0.04em] text-[#1a1a1a]">Summary</h2>
              </div>
              <div class="p-5 flex flex-col gap-3">
                <div class="flex justify-between font-sans text-[13px] text-[#666]">
                  <span>Subtotal</span>
                  <span>{{ order.subtotal | currency }}</span>
                </div>
                <div *ngIf="order.discount > 0" class="flex justify-between font-sans text-[13px] text-emerald-700 font-semibold">
                  <span>Discount <span *ngIf="order.couponCode" class="text-[10px] font-bold px-1.5 py-0.5 border border-emerald-100 bg-emerald-50 rounded uppercase font-mono">{{ order.couponCode }}</span></span>
                  <span>-{{ order.discount | currency }}</span>
                </div>
                <div class="flex justify-between font-sans text-[13px] text-[#666]">
                  <span>Shipping</span>
                  <span class="text-brand-green font-semibold">{{ order.shippingCost === 0 ? 'Free' : (order.shippingCost | currency) }}</span>
                </div>
                <div class="flex justify-between font-sans text-[13px] text-[#666]">
                  <span>Tax</span>
                  <span>{{ order.tax | currency }}</span>
                </div>
                <div class="border-t border-brand-border pt-3 flex justify-between font-sans text-[15px] font-bold text-[#1a1a1a]">
                  <span>Total</span>
                  <span class="text-brand-green">{{ order.total | currency }}</span>
                </div>
              </div>
            </div>

            <!-- Shipping Address -->
            <div class="bg-white border border-brand-border rounded-2xl overflow-hidden">
              <div class="px-5 py-4 border-b border-brand-border">
                <h2 class="font-display text-[20px] tracking-[0.04em] text-[#1a1a1a]">Ship To</h2>
              </div>
              <div class="p-5">
                <div class="flex gap-3 items-start">
                  <div class="w-9 h-9 rounded-lg bg-brand-tint flex items-center justify-center shrink-0">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="2" stroke-linecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  </div>
                  <p class="font-sans text-[13px] text-[#666] leading-[1.75]">
                    {{ order.shipping.street }}<br>
                    {{ order.shipping.city }}, {{ order.shipping.state }} {{ order.shipping.zip }}<br>
                    {{ order.shipping.country }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Estimated Delivery -->
            <div *ngIf="!cancelled" class="bg-brand-tint border border-brand-green/20 rounded-2xl p-5">
              <div class="flex gap-3 items-center">
                <div class="w-9 h-9 rounded-lg bg-brand-green/10 flex items-center justify-center shrink-0">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#1c3829" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                </div>
                <div>
                  <p class="font-sans text-[11px] text-brand-green/60 font-semibold tracking-wide uppercase">
                    {{ delivered ? 'Delivered On' : 'Est. Delivery' }}
                  </p>
                  <p class="font-sans text-[13.5px] font-bold text-brand-green mt-0.5">{{ order.estimatedDelivery }}</p>
                </div>
              </div>
            </div>

            <!-- Need help -->
            <div class="bg-white border border-brand-border rounded-2xl p-5">
              <p class="font-sans text-[13px] font-semibold text-[#1a1a1a] mb-1">Need help with this order?</p>
              <p class="font-sans text-[12px] text-[#aaa] mb-3">Our support team is available Mon – Fri, 9AM – 6PM EST.</p>
              <a href="mailto:support@piccollo.com"
                class="inline-flex items-center gap-2 font-sans text-[12.5px] font-semibold text-brand-green no-underline hover:underline">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                Contact Support
              </a>
            </div>

          </div>
        </div>
      </div>

      <!-- Not found -->
      <ng-template #notFound>
        <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-24 text-center">
          <p class="font-display text-[64px] text-brand-border tracking-wider font-bold">404</p>
          <p class="font-sans text-[15px] text-[#999] mt-2 mb-6">Order not found or loading...</p>
          <a routerLink="/profile"
            class="inline-block bg-brand-green text-white px-7 py-3 rounded-lg font-sans text-[13.5px] font-semibold no-underline hover:bg-brand-green-dark transition-colors duration-200">
            Back to Profile
          </a>
        </div>
      </ng-template>
    </div>
  `,
})
export class OrderDetailComponent implements OnInit {
  order: OrderDetail | null = null;
  readonly STEPS = STEPS;

  get cancelled() { return this.order?.status === 'Cancelled'; }
  get delivered()  { return this.order?.status === 'Delivered'; }
  get active()     { return this.order?.status === 'Processing' || this.order?.status === 'Shipped'; }

  constructor(
    private route: ActivatedRoute, 
    private orderService: OrderService,
    private addressService: AddressService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    if (id) {
      this.orderService.getOrderById(id).subscribe({
        next: (dbOrder) => {
          if (dbOrder) {
            this.addressService.getAddresses().subscribe({
              next: (addresses) => {
                this.order = this.mapDbToOrderDetail(dbOrder, addresses);
              },
              error: () => {
                this.order = this.mapDbToOrderDetail(dbOrder, []);
              }
            });
          }
        },
        error: (err) => {
          console.error('Error fetching order:', err);
        }
      });
    }
  }

  cancelOrder() {
    alert('To cancel this order, please contact support at support@piccollo.com or via the Contact Support link below. Our team will process your refund immediately.');
  }

  mapDbToOrderDetail(dbOrder: any, addresses: any[] = []): OrderDetail {
    const dateObj = new Date(dbOrder.createdAt);
    const formattedDate = dateObj.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    const capitalizedStatus = (dbOrder.status.charAt(0).toUpperCase() + dbOrder.status.slice(1)) as OrderDetail['status'];

    // Map items
    const items = (dbOrder.items ?? []).map((item: any) => {
      const colorNames: Record<string, string> = {
        '#1c3829': 'Forest Green',
        '#2d2d2d': 'Charcoal Black',
        '#c4a882': 'Desert Tan',
        '#f0ece4': 'Alpine White',
        '#7ab896': 'Sage Green',
        '#aaa': 'Silver',
        '#7ba3be': 'Sky Blue',
        '#7b5ea8': 'Royal Purple',
        '#374151': 'Slate Gray'
      };
      const variantName = colorNames[item.color] || item.product?.color || 'Standard';

      return {
        name: item.product?.name || 'Backpack',
        variant: variantName,
        qty: item.quantity,
        price: item.price,
        color: item.color || '#2d2d2d'
      };
    });

    // Calculate timeline
    const timeline: TrackEvent[] = [];
    const status = capitalizedStatus;

    const orderPlacedDate = dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }) + ' · ' + dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    // Processing date (e.g. + 2 hours)
    const procDate = new Date(dateObj.getTime() + 2 * 60 * 60 * 1000);
    const processingDate = procDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }) + ' · ' + procDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    // Shipped date (+ 1 day)
    const shipDate = new Date(dateObj.getTime() + 24 * 60 * 60 * 1000);
    const shippedDate = shipDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }) + ' · ' + shipDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    // Estimated delivery (+ 3 days)
    const estDelivDate = new Date(dateObj.getTime() + 3 * 24 * 60 * 60 * 1000);
    const estimatedDelivery = estDelivDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    if (status === 'Cancelled') {
      timeline.push({ label: 'Order Placed', date: orderPlacedDate, location: 'Online', done: true });
      timeline.push({ label: 'Cancelled', date: orderPlacedDate, location: 'Cancellation Processed', done: true });
    } else {
      timeline.push({
        label: 'Order Placed',
        date: orderPlacedDate,
        location: 'Online',
        done: true
      });

      timeline.push({
        label: 'Processing',
        date: status === 'Processing' ? 'In progress' : processingDate,
        location: 'Warehouse, NJ',
        done: status !== 'Processing'
      });

      timeline.push({
        label: 'Shipped',
        date: status === 'Processing' ? 'Pending' : (status === 'Shipped' ? 'In transit' : shippedDate),
        location: status === 'Processing' ? '' : 'Distribution Center, NJ',
        done: status === 'Delivered'
      });

      timeline.push({
        label: 'Out for Delivery',
        date: status === 'Delivered' ? estimatedDelivery : 'Pending',
        location: status === 'Delivered' ? 'Local Hub' : '',
        done: status === 'Delivered'
      });

      timeline.push({
        label: 'Delivered',
        date: status === 'Delivered' ? estimatedDelivery : 'Pending',
        location: status === 'Delivered' ? 'Delivery Address' : '',
        done: status === 'Delivered'
      });
    }

    const defaultAddr = addresses.find(a => a.default) || addresses[0];
    const shipping = defaultAddr ? {
      street: defaultAddr.street,
      city: defaultAddr.city,
      state: defaultAddr.state,
      zip: defaultAddr.zip,
      country: defaultAddr.country
    } : {
      street: '45 Riverside Drive, Apt 8B',
      city: 'New York',
      state: 'NY',
      zip: '10025',
      country: 'United States'
    };

    return {
      id: `#${dbOrder.id.substring(0, 8).toUpperCase()}`,
      date: formattedDate,
      status: capitalizedStatus,
      items,
      shipping,
      subtotal: dbOrder.subtotal,
      shippingCost: dbOrder.shipping,
      tax: dbOrder.tax,
      discount: dbOrder.discountApplied || 0,
      total: dbOrder.total,
      couponCode: dbOrder.coupon?.code || null,
      tracking: status === 'Shipped' || status === 'Delivered' ? '1Z999AA10123456784' : '—',
      carrier: status === 'Shipped' || status === 'Delivered' ? 'UPS' : '—',
      estimatedDelivery: status === 'Cancelled' ? '—' : estimatedDelivery,
      timeline
    };
  }

  isStepDone(stepIndex: number): boolean {
    if (!this.order) return false;
    const current = this.STEPS.indexOf(this.currentStep);
    return stepIndex < current || (stepIndex === current && this.order.timeline[stepIndex]?.done);
  }

  isStepActive(stepIndex: number): boolean {
    if (!this.order) return false;
    const current = this.STEPS.indexOf(this.currentStep);
    return stepIndex === current && !this.isStepDone(stepIndex);
  }

  get currentStep(): string {
    if (!this.order) return '';
    const done = this.order.timeline.filter(t => t.done);
    return done.length > 0 ? done[done.length - 1].label : '';
  }

  statusClass(status: OrderDetail['status']) {
    const map: Record<OrderDetail['status'], string> = {
      Delivered: 'bg-green-50 text-green-700',
      Shipped: 'bg-blue-50 text-blue-700',
      Processing: 'bg-amber-50 text-amber-700',
      Cancelled: 'bg-red-50 text-red-600',
    };
    return map[status];
  }
}
