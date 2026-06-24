import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OrderService, Order, OrderItem } from '../../../shared/services/order.service';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-admin-order-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatDialogModule],
  template: `
    <div class="space-y-6 animate-[fadeIn_0.3s_ease-out] max-w-full overflow-hidden font-sans">
      
      <!-- Top Actions Breadcrumb Bar -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-brand-border/40 shadow-[0_2px_8px_rgba(0,0,0,0.01)] shrink-0">
        <div class="flex items-center gap-3">
          <button routerLink="/admin/orders" 
                  class="p-2 rounded-lg hover:bg-brand-cream/60 text-[#777] hover:text-[#111] transition-colors border border-brand-border/30 bg-white cursor-pointer flex items-center justify-center" 
                  title="Back to Order list">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
            </svg>
          </button>
          
          <div class="flex flex-col">
            <div class="flex items-center gap-2">
              <h1 class="font-display text-[20px] md:text-[22px] tracking-wide text-[#111] font-semibold m-0 leading-none">Order Invoice</h1>
              <span class="inline-flex px-2.5 py-0.5 rounded-full text-[10.5px] font-bold tracking-wide uppercase border bg-brand-cream/40 text-brand-green border-brand-green/10">
                #{{ orderId?.substring(0, 8) }}
              </span>
            </div>
            <span class="text-[11.5px] text-[#777] mt-1">Audit detailed purchase items and manage dispatch routing states.</span>
          </div>
        </div>

        <div class="flex items-center gap-2.5 w-full sm:w-auto">
          <!-- Print Receipt Button -->
          <button (click)="printReceipt()" 
                  class="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 border border-brand-border/60 rounded-lg font-semibold text-[13px] text-[#555] hover:text-[#111] hover:bg-[#faf9f6] transition-colors bg-white cursor-pointer">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <polyline points="6 9 6 2 18 2 18 9"/>
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
              <rect x="6" y="14" width="12" height="8"/>
            </svg>
            Print Receipt
          </button>
        </div>
      </div>

      <!-- Error feedback -->
      <div *ngIf="toastMessage" class="p-4 rounded-xl flex items-start gap-3 animate-[slideIn_0.25s_ease-out] shadow-sm"
           [ngClass]="toastType === 'success' ? 'bg-[#edf7ed] border border-[#c3e6cb] text-[#1e4620]' : 'bg-[#fdf0f0] border border-[#f5c6cb] text-[#721c24]'">
        <svg class="shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <circle cx="12" cy="12" r="10"/>
          <ng-container *ngIf="toastType === 'success'; else errorIcon">
            <polyline points="20 6 9 17 4 12"/>
          </ng-container>
          <ng-template #errorIcon>
            <line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </ng-template>
        </svg>
        <p class="text-[12.5px] font-semibold flex-1">{{ toastMessage }}</p>
        <button (click)="toastMessage = ''" class="text-current opacity-60 hover:opacity-100 p-0.5 transition-opacity bg-transparent border-0 cursor-pointer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div *ngIf="loading" class="flex flex-col items-center justify-center py-24 space-y-4 animate-pulse bg-white rounded-xl border border-brand-border/40">
        <div class="w-10 h-10 border-4 border-brand-green/30 border-t-brand-green rounded-full animate-spin"></div>
        <p class="text-brand-green font-medium text-[13px] tracking-wide">Loading detailed invoice records...</p>
      </div>

      <!-- Main Ledger Column Layout -->
      <div *ngIf="!loading && order" class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        <!-- Left 2/3 Column: Invoice Details & Control Stepper -->
        <div class="lg:col-span-2 space-y-6">
          
          <!-- Stepper Visual Progress Bar -->
          <div class="bg-white p-6 rounded-xl border border-brand-border/40 shadow-[0_2px_12px_rgba(0,0,0,0.015)]">
            <h3 class="text-[11.5px] font-bold text-brand-green uppercase tracking-wider border-b border-gray-100 pb-2.5 mb-5 leading-none">Fulfillment Stepper</h3>
            
            <div class="flex items-center justify-between relative px-2 sm:px-6">
              <!-- Stepper Connection line -->
              <div class="absolute top-[18px] left-[40px] right-[40px] h-[3px] bg-brand-border/40 z-0">
                <div class="h-full bg-brand-green transition-all duration-500" [style.width.%]="getStepperProgressPercent()"></div>
              </div>
              
              <!-- Placed State -->
              <div class="flex flex-col items-center z-10 select-none">
                <div class="w-9 h-9 rounded-full flex items-center justify-center font-bold text-[13px] border-2 transition-all duration-300"
                     [ngClass]="getStepClasses('placed')">
                  ✓
                </div>
                <span class="text-[11.5px] font-semibold text-[#111] mt-2">Placed</span>
                <span class="text-[9.5px] text-[#888] mt-0.5">{{ formatDate(order.createdAt) }}</span>
              </div>

              <!-- Processing State -->
              <div class="flex flex-col items-center z-10 select-none">
                <div class="w-9 h-9 rounded-full flex items-center justify-center font-bold text-[13px] border-2 transition-all duration-300"
                     [ngClass]="getStepClasses('processing')">
                  {{ isStepCompleted('processing') ? '✓' : '2' }}
                </div>
                <span class="text-[11.5px] font-semibold text-[#111] mt-2">Processing</span>
                <span class="text-[9.5px] text-[#888] mt-0.5">{{ order.status === 'processing' ? 'Active' : (isStepCompleted('processing') ? 'Done' : 'Pending') }}</span>
              </div>

              <!-- Shipped State -->
              <div class="flex flex-col items-center z-10 select-none">
                <div class="w-9 h-9 rounded-full flex items-center justify-center font-bold text-[13px] border-2 transition-all duration-300"
                     [ngClass]="getStepClasses('shipped')">
                  {{ isStepCompleted('shipped') ? '✓' : '3' }}
                </div>
                <span class="text-[11.5px] font-semibold text-[#111] mt-2">Shipped</span>
                <span class="text-[9.5px] text-[#888] mt-0.5">{{ order.status === 'shipped' ? 'Active' : (isStepCompleted('shipped') ? 'Done' : 'Pending') }}</span>
              </div>

              <!-- Delivered State -->
              <div class="flex flex-col items-center z-10 select-none">
                <div class="w-9 h-9 rounded-full flex items-center justify-center font-bold text-[13px] border-2 transition-all duration-300"
                     [ngClass]="getStepClasses('delivered')">
                  {{ isStepCompleted('delivered') ? '✓' : '4' }}
                </div>
                <span class="text-[11.5px] font-semibold text-[#111] mt-2">Delivered</span>
                <span class="text-[9.5px] text-[#888] mt-0.5">{{ order.status === 'delivered' ? 'Completed' : 'Pending' }}</span>
              </div>
            </div>
          </div>

          <!-- Fulfillment Controls Console -->
          <div *ngIf="order.status !== 'cancelled'" 
               class="bg-white p-6 rounded-xl border border-brand-border/40 shadow-[0_2px_12px_rgba(0,0,0,0.015)]">
            <h3 class="text-[11.5px] font-bold text-brand-green uppercase tracking-wider border-b border-gray-100 pb-2.5 mb-4 leading-none">Fulfillment Dispatch Operations</h3>
            <p class="text-[12.5px] text-[#666] mb-5">Select a button below to transition this invoice state forward inside the database logs immediately.</p>
            
            <div class="flex flex-wrap gap-3">
              <!-- Processing trigger button -->
              <button *ngIf="order.status === 'processing'" (click)="transitionStatus('shipped')"
                      class="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-green text-white border-0 font-semibold text-[13px] rounded-lg cursor-pointer hover:bg-brand-green-dark transition-all shadow-sm">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                Mark Dispatch Shipped
              </button>

              <!-- Confirm delivery button -->
              <button *ngIf="order.status === 'shipped'" (click)="transitionStatus('delivered')"
                      class="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 bg-[#15803d] text-white border-0 font-semibold text-[13px] rounded-lg cursor-pointer hover:bg-[#166534] transition-all shadow-sm">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                Confirm Order Delivered
              </button>

              <!-- Demote back option -->
              <button *ngIf="order.status === 'shipped'" (click)="transitionStatus('processing')"
                      class="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 border border-brand-border/60 rounded-lg font-semibold text-[13px] text-[#555] hover:text-[#111] hover:bg-[#faf9f6] transition-colors bg-white cursor-pointer">
                Revert back to Processing
              </button>

              <!-- Cancel Transaction action -->
              <button *ngIf="order.status !== 'delivered'" (click)="transitionStatus('cancelled')"
                      class="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 bg-[#c0392b] text-white border-0 font-semibold text-[13px] rounded-lg cursor-pointer hover:bg-[#721c24] transition-all shadow-sm sm:ml-auto">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                Cancel Checkout
              </button>
            </div>
          </div>

          <!-- Transaction cancelled banner -->
          <div *ngIf="order.status === 'cancelled'" 
               class="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-800 animate-[slideIn_0.25s_ease-out]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="shrink-0"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            <div class="flex-1">
              <p class="text-[13px] font-bold">Transaction Terminated</p>
              <p class="text-[11.5px] opacity-90 mt-0.5">This shopping order check-out was marked as Cancelled by the administration and all logistics are frozen.</p>
            </div>
          </div>

          <!-- Itemized Invoice Card -->
          <div class="bg-white rounded-xl border border-brand-border/40 shadow-[0_2px_12px_rgba(0,0,0,0.015)] overflow-hidden">
            <h3 class="text-[11.5px] font-bold text-brand-green uppercase tracking-wider border-b border-gray-100 p-6 pb-2.5 leading-none">Purchased Items Ledger</h3>
            
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse font-sans text-[13px]">
                <thead>
                  <tr class="bg-brand-cream/10 border-b border-brand-border/40">
                    <th class="p-4 pl-6 font-semibold text-[#777] text-[11.5px]">Backpack Model</th>
                    <th class="p-4 font-semibold text-[#777] text-[11.5px] text-center">Swatch</th>
                    <th class="p-4 font-semibold text-[#777] text-[11.5px] text-center">Qty</th>
                    <th class="p-4 font-semibold text-[#777] text-[11.5px] text-right">Unit Price</th>
                    <th class="p-4 pr-6 font-semibold text-[#777] text-[11.5px] text-right">Billing Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of order.items" class="border-b border-gray-100 hover:bg-[#faf9f6]/40 transition-colors">
                    <td class="p-4 pl-6">
                      <div class="flex items-center gap-3">
                        <div class="w-11 h-11 rounded-lg bg-brand-cream/30 border border-brand-border/30 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          <img [src]="item.product?.img" class="w-full h-full object-cover" alt="Product preview"
                               (error)="$any($event.target).src = 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=50&h=50&fit=crop'">
                        </div>
                        <div class="flex flex-col">
                          <span class="font-semibold text-[#111] leading-tight truncate max-w-[170px]" [title]="item.product?.name">{{ item.product?.name || 'Unknown Backpack' }}</span>
                          <span class="text-[10px] text-[#888] font-mono mt-0.5">REF: #{{ item.productId }}</span>
                        </div>
                      </div>
                    </td>
                    <td class="p-4 text-center">
                      <div class="flex items-center justify-center gap-1.5">
                        <span class="w-3.5 h-3.5 rounded-full border border-gray-300 shadow-inner" [style.background-color]="item.color" [title]="item.color"></span>
                        <span class="text-[11.5px] text-[#555] font-mono">{{ item.color }}</span>
                      </div>
                    </td>
                    <td class="p-4 text-center text-[#111] font-semibold">
                      {{ item.quantity }}
                    </td>
                    <td class="p-4 text-right font-medium text-[#555]">
                      \${{ item.price }}
                    </td>
                    <td class="p-4 pr-6 text-right font-bold text-brand-green">
                      \${{ item.price * item.quantity }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Invoice Total breakdown calculations -->
            <div class="flex justify-end p-6 border-t border-gray-100 bg-[#faf9f6]/20">
              <div class="w-full sm:w-72 space-y-2.5 font-sans text-[13px]">
                <div class="flex justify-between text-[#666]">
                  <span>Items Subtotal:</span>
                  <span class="font-semibold text-[#111]">\${{ order.subtotal }}</span>
                </div>
                <div class="flex justify-between text-[#666]">
                  <span>VAT / Sales Tax (10%):</span>
                  <span class="font-semibold text-[#111]">\${{ order.tax }}</span>
                </div>
                <div class="flex justify-between text-[#666]">
                  <span>Fulfillment Shipping:</span>
                  <span class="font-semibold text-[#111]">
                    {{ order.shipping === 0 ? 'FREE' : '$' + order.shipping }}
                  </span>
                </div>
                <div class="border-t border-brand-border/40 my-2 pt-2.5 flex justify-between text-[#111] text-[15px] font-bold">
                  <span>Grand Total Paid:</span>
                  <span class="text-brand-green text-[16px]">\${{ order.total }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right 1/3 Column: Customer profile & metadata -->
        <div class="space-y-6">
          
          <!-- Buyer Profile Details Card -->
          <div class="bg-white p-6 rounded-xl border border-brand-border/40 shadow-[0_2px_12px_rgba(0,0,0,0.015)]">
            <h3 class="text-[11.5px] font-bold text-brand-green uppercase tracking-wider border-b border-gray-100 pb-2.5 mb-4 leading-none">Buyer Profile</h3>
            
            <div class="flex items-center gap-3.5 mb-5 select-none">
              <div class="w-12 h-12 rounded-full bg-brand-gold text-brand-green font-display text-[15px] font-bold flex items-center justify-center shadow-sm">
                {{ getInitials(order.user?.name) }}
              </div>
              <div class="flex flex-col min-w-0">
                <span class="text-[14px] font-bold text-[#111] truncate leading-tight">{{ order.user?.name || 'Anonymous User' }}</span>
                <span class="text-[10px] text-[#d4a853] bg-brand-green px-2 py-0.5 rounded-full font-bold uppercase tracking-wide w-max mt-1.5">Registered Member</span>
              </div>
            </div>

            <div class="space-y-3.5 font-sans text-[12.5px] text-[#555] border-t border-gray-50 pt-4">
              <div class="flex items-start gap-3">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="2" stroke-linecap="round" class="shrink-0 mt-0.5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                <div class="flex flex-col min-w-0">
                  <span class="font-semibold text-[#111]">Email Address</span>
                  <span class="truncate mt-0.5 font-medium">{{ order.user?.email || '—' }}</span>
                </div>
              </div>

              <div class="flex items-start gap-3">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="2" stroke-linecap="round" class="shrink-0 mt-0.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                <div class="flex flex-col min-w-0">
                  <span class="font-semibold text-[#111]">Phone Number</span>
                  <span class="mt-0.5 font-medium">{{ order.user?.phone || 'No phone registered' }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Shipping Target card -->
          <div class="bg-white p-6 rounded-xl border border-brand-border/40 shadow-[0_2px_12px_rgba(0,0,0,0.015)] font-sans">
            <h3 class="text-[11.5px] font-bold text-brand-green uppercase tracking-wider border-b border-gray-100 pb-2.5 mb-4 leading-none">Shipping Coordinates</h3>
            
            <div class="flex items-start gap-3 text-[12.5px] text-[#555]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="2" stroke-linecap="round" class="shrink-0 mt-0.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <div class="space-y-1 font-medium">
                <p class="font-bold text-[#111] leading-none mb-1.5">Standard Checkout Target</p>
                <p>1248 Oakridge Boulevard</p>
                <p>Suite 300, Silicon Valley</p>
                <p>California, CA 94025</p>
                <p class="text-[11px] text-[#888] font-semibold mt-1">Country: United States</p>
              </div>
            </div>
          </div>

          <!-- Print Invoice instructions -->
          <div class="bg-[#f5f2e9] p-5 rounded-xl border border-brand-border/60 font-sans text-[12px] text-[#555] leading-relaxed">
            <span class="font-bold text-[#1c3829] block mb-1">💡 Pro-Tip for Superusers:</span>
            To catalog hard-copy duplicates, choose "Print Receipt". Your browser will generate a print layout hiding layout nav links automatically!
          </div>

        </div>

      </div>

    </div>
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(5px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes slideIn {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    
    /* Responsive print styles to format invoices for paper */
    @media print {
      body * {
        visibility: hidden;
      }
      .lg\\:col-span-2, .lg\\:col-span-2 * {
        visibility: visible;
      }
      .lg\\:col-span-2 {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        border: none !important;
        box-shadow: none !important;
      }
      /* Hide Stepper and fulfillment actions from printed receipts */
      .stepper, .fulfillment-controls, h3:first-of-type, .bg-white:first-of-type {
        display: none !important;
      }
    }
  `]
})
export class AdminOrderDetailComponent implements OnInit {
  orderId: string | null = null;
  order: any = null;
  loading = true;
  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.orderId = params.get('id');
      if (this.orderId) {
        this.loadOrderDetail(this.orderId);
      } else {
        this.router.navigate(['/admin/orders']);
      }
    });
  }

  showToast(message: string, type: 'success' | 'error' = 'success'): void {
    this.toastMessage = message;
    this.toastType = type;

    if (type === 'success') {
      setTimeout(() => {
        if (this.toastMessage === message) {
          this.toastMessage = '';
        }
      }, 5000);
    }
  }

  loadOrderDetail(id: string): void {
    this.loading = true;
    this.orderService.getOrderById(id).subscribe({
      next: (order: Order) => {
        this.order = order;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load order details:', err);
        this.showToast('Could not fetch detailed invoice from system registry. Check database connection.', 'error');
        this.loading = false;
      }
    });
  }

  // Stepper Visual Percent calculator
  getStepperProgressPercent(): number {
    if (!this.order) return 0;
    switch (this.order.status.toLowerCase()) {
      case 'placed': return 0;
      case 'processing': return 33;
      case 'shipped': return 66;
      case 'delivered': return 100;
      default: return 0;
    }
  }

  isStepCompleted(step: string): boolean {
    if (!this.order) return false;
    const s = this.order.status.toLowerCase();
    
    if (step === 'processing') {
      return s === 'processing' || s === 'shipped' || s === 'delivered';
    }
    if (step === 'shipped') {
      return s === 'shipped' || s === 'delivered';
    }
    if (step === 'delivered') {
      return s === 'delivered';
    }
    return false;
  }

  getStepClasses(step: string): string {
    if (!this.order) return 'border-brand-border/40 text-[#ccc] bg-white';
    
    const s = this.order.status.toLowerCase();
    
    // Custom check for Cancelled state
    if (s === 'cancelled') {
      return 'border-rose-300 text-rose-600 bg-rose-50';
    }

    if (step === 'placed') {
      return 'border-brand-green text-white bg-brand-green';
    }

    const completed = this.isStepCompleted(step);
    const active = s === step;

    if (active) {
      return 'border-brand-green text-brand-green bg-brand-cream animate-pulse';
    }
    if (completed) {
      return 'border-brand-green text-white bg-brand-green';
    }
    return 'border-brand-border/40 text-[#ccc] bg-white';
  }

  // Transition Order status action
  transitionStatus(newStatus: string): void {
    if (!this.order) return;

    const isDestructive = newStatus.toLowerCase() === 'cancelled';
    
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: {
        title: isDestructive ? 'Cancel Fulfillment Order' : 'Update Fulfillment Log',
        message: isDestructive 
          ? `Are you sure you want to permanently cancel this order? This action will automatically restore all product quantities to warehouse inventory.` 
          : `Are you sure you want to transition this order status to "${newStatus.toUpperCase()}"?`,
        confirmText: isDestructive ? 'Cancel Order' : 'Update Status',
        cancelText: 'Cancel',
        actionType: isDestructive ? 'delete' : 'confirm'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.orderService.updateOrderStatusAdmin(this.order.id, newStatus).subscribe({
          next: (res) => {
            this.order!.status = newStatus;
            this.showToast(`Invoice fulfillment shifted to "${newStatus.toUpperCase()}" successfully.`);
          },
          error: (err) => {
            console.error('Failed to change status:', err);
            this.showToast(err.error?.error || 'Failed to update transaction logistics.', 'error');
          }
        });
      }
    });
  }

  getInitials(name?: string): string {
    if (!name) return 'U';
    return name
      .split(' ')
      .filter(n => n.length > 0)
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '—';
    const dateObj = new Date(dateStr);
    return dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  printReceipt(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }
}
