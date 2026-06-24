import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { OrderService, Order } from '../../../shared/services/order.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDialogModule,
    MatButtonModule,
    MatMenuModule
  ],
  template: `
    <div class="space-y-6 animate-[fadeIn_0.35s_ease-out] max-w-full overflow-hidden">
      
      <!-- Top Actions Console Bar -->
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-brand-border/40 shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
        <!-- Title with count badge -->
        <div class="flex items-center gap-2.5">
          <h1 class="font-display text-[22px] tracking-wide text-[#111] font-semibold m-0 leading-none">Checkout Transactions</h1>
          <span class="px-2.5 py-1 bg-brand-cream/60 text-brand-green font-sans text-[11px] font-bold rounded-full select-none">
            {{ dataSource.data.length }} sales
          </span>
        </div>

        <!-- Right Side controls (Search, filter) -->
        <div class="flex lg:flex-nowrap flex-wrap items-center gap-3 w-full md:w-auto">
          <!-- Material Search Bar (Without Floating Label) -->
          <mat-form-field class="w-full sm:w-64 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
            <input matInput type="text" [(ngModel)]="searchQuery" (input)="applyFilter()" placeholder="Search Invoice ID, Client Name/Email...">
            <span matPrefix class="mr-2 text-gray-400 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </span>
          </mat-form-field>
          
          <!-- Material Status Filter Dropdown (Without Floating Label) -->
          <mat-form-field class="w-full sm:w-48 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
            <mat-select [(ngModel)]="statusFilter" (selectionChange)="applyFilter()" placeholder="Filter by Status">
              <mat-option value="all">All Transactions</mat-option>
              <mat-option value="processing">Processing</mat-option>
              <mat-option value="shipped">Shipped</mat-option>
              <mat-option value="delivered">Delivered</mat-option>
              <mat-option value="cancelled">Cancelled</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>

      <!-- Action outcome feedback toast -->
      <div *ngIf="toastMessage" class="p-4 rounded-xl flex items-start gap-3 animate-[slideIn_0.25s_ease-out] shadow-sm"
           [ngClass]="toastType === 'success' ? 'bg-[#edf7ed] border border-[#c3e6cb] text-[#1e4620]' : 'bg-[#fdf0f0] border border-[#f5c6cb] text-[#721c24]'">
        <svg class="shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <ng-container *ngIf="toastType === 'success'; else errorIcon">
            <polyline points="20 6 9 17 4 12"/>
          </ng-container>
          <ng-template #errorIcon>
            <line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </ng-template>
        </svg>
        <div class="flex-1 min-w-0">
          <p class="text-[12.5px] font-semibold truncate">{{ toastType === 'success' ? 'Success' : 'Error' }}</p>
          <p class="text-[12px] opacity-90 mt-0.5">{{ toastMessage }}</p>
        </div>
        <button (click)="toastMessage = ''" class="text-current opacity-60 hover:opacity-100 p-0.5 transition-opacity bg-transparent border-0 cursor-pointer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <!-- Grid Table Container -->
      <div class="bg-white rounded-xl border border-brand-border/40 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
        
        <!-- Table Loading state -->
        <div *ngIf="loading" class="flex flex-col items-center justify-center py-20 space-y-4 animate-pulse">
          <div class="w-10 h-10 border-4 border-brand-green/30 border-t-brand-green rounded-full animate-spin"></div>
          <p class="text-brand-green font-medium text-[13px] tracking-wide">Loading checkout archives...</p>
        </div>

        <!-- Scrollable Material Data Table -->
        <div *ngIf="!loading" class="overflow-x-auto rounded-lg">
          <table mat-table [dataSource]="dataSource" matSort class="w-full piccollo-high-fidelity-table select-none">
            
            <!-- Order ID & Date Column -->
            <ng-container matColumnDef="orderId">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="createdAt" class="min-w-[170px] px-4">Invoice metadata</th>
              <td mat-cell *matCellDef="let order" class="px-4 py-3">
                <div class="flex flex-col">
                  <span class="text-[13.5px] font-semibold text-[#111] leading-none">Invoice #{{ order.id.substring(0, 8) }}...</span>
                  <span class="text-[10.5px] text-[#888] font-medium mt-1.5 flex items-center gap-1">
                    Placed: {{ formatDate(order.createdAt) }}
                  </span>
                </div>
              </td>
            </ng-container>

            <!-- Customer Details Column -->
            <ng-container matColumnDef="customer">
              <th mat-header-cell *matHeaderCellDef class="min-w-[180px] px-4">Buyer details</th>
              <td mat-cell *matCellDef="let order" class="px-4 py-3">
                <div class="flex flex-col">
                  <span class="text-[13px] font-bold text-[#111] leading-none">{{ order.user?.name || 'Anonymous User' }}</span>
                  <span class="text-[11px] text-[#555] mt-1.5 leading-none">{{ order.user?.email || '—' }}</span>
                </div>
              </td>
            </ng-container>

            <!-- Checkout Items Count Column -->
            <ng-container matColumnDef="items">
              <th mat-header-cell *matHeaderCellDef class="px-4 text-center">Items</th>
              <td mat-cell *matCellDef="let order" class="px-4 py-3 text-center font-semibold text-[#111] text-[13px]">
                {{ getItemsCount(order) }}
              </td>
            </ng-container>

            <!-- Financial Calculations Total Column -->
            <ng-container matColumnDef="total">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="total" class="px-4">Billing total</th>
              <td mat-cell *matCellDef="let order" class="px-4 py-3">
                <div class="flex flex-col leading-tight">
                  <span class="text-[13.5px] font-bold text-brand-green">\${{ order.total }}</span>
                  <span class="text-[10px] text-[#888] mt-0.5">
                    MSRP: \${{ order.subtotal }} (+ \${{ order.tax }} Tax)
                  </span>
                </div>
              </td>
            </ng-container>

            <!-- Status selector drop down column -->
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="status" class="px-4">Fulfillment Status</th>
              <td mat-cell *matCellDef="let order" class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <mat-form-field class="w-36 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                    <mat-select [ngModel]="order.status" (ngModelChange)="changeStatus(order, $event)" 
                                [ngClass]="getStatusClasses(order.status)">
                      <mat-option value="processing">Processing</mat-option>
                      <mat-option value="shipped">Shipped</mat-option>
                      <mat-option value="delivered">Delivered</mat-option>
                      <mat-option value="cancelled">Cancelled</mat-option>
                    </mat-select>
                  </mat-form-field>
                </div>
              </td>
            </ng-container>

            <!-- Audit actions Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="w-16 px-4 text-center">Actions</th>
              <td mat-cell *matCellDef="let order" class="w-16 px-4 py-3 text-center">
                <button mat-icon-button [matMenuTriggerFor]="actionsMenu" class="piccollo-table-action-btn border-0 bg-transparent" title="Fulfillment Options">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="mx-auto !w-4">
                    <circle cx="12" cy="5" r="1.25" fill="currentColor"/><circle cx="12" cy="12" r="1.25" fill="currentColor"/><circle cx="12" cy="19" r="1.25" fill="currentColor"/>
                  </svg>
                </button>
                <mat-menu #actionsMenu="matMenu" xPosition="before" class="piccollo-profile-mat-menu">
                  <button mat-menu-item (click)="viewOrderReceipt(order)">
                    <svg class="inline-block mr-2 text-gray-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    <span>View Detail & Invoice</span>
                  </button>
                  <button mat-menu-item *ngIf="order.status === 'processing'" (click)="changeStatus(order, 'shipped')">
                    <svg class="inline-block mr-2 text-blue-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                    <span>Mark as Shipped</span>
                  </button>
                  <button mat-menu-item *ngIf="order.status === 'shipped'" (click)="changeStatus(order, 'delivered')">
                    <svg class="inline-block mr-2 text-green-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                    <span>Mark as Delivered</span>
                  </button>
                  <hr class="my-1 border-gray-100" *ngIf="order.status !== 'delivered' && order.status !== 'cancelled'">
                  <button mat-menu-item *ngIf="order.status !== 'delivered' && order.status !== 'cancelled'" (click)="changeStatus(order, 'cancelled')" class="logout-item">
                    <svg class="inline-block mr-2" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                    <span>Cancel Order</span>
                  </button>
                </mat-menu>
              </td>
            </ng-container>

            <!-- Header and Row Structure definitions -->
            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="hover:bg-brand-cream/5 transition-colors border-b border-[#eaeaea]"></tr>
          </table>

          <!-- Empty filter search result state -->
          <div *ngIf="dataSource.filteredData.length === 0" class="py-16 text-center bg-white">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ccc" stroke-width="2" stroke-linecap="round" class="mx-auto mb-3">
              <circle cx="12" cy="12" r="10"/><polyline points="12 8 8 12 12 16"/><line x1="16" y1="12" x2="8" y2="12"/>
            </svg>
            <h4 class="font-display text-[16px] text-[#555] tracking-wide">No Transactions Found</h4>
            <p class="font-sans text-[12.5px] text-[#999] mt-0.5">We couldn't find any checkouts matching: "{{ searchQuery }}".</p>
          </div>
        </div>

        <!-- Beautiful Material Paginator -->
        <mat-paginator [pageSizeOptions]="[5, 10, 20]"
                       [pageSize]="10"
                       showFirstLastButtons
                       class="piccollo-paginator">
        </mat-paginator>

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
    
    /* Elegant dynamic color coding of text within selective forms */
    ::ng-deep .processing, ::ng-deep .pending {
      color: #b37d1b !important;
      font-weight: 600 !important;
    }
    ::ng-deep .shipped {
      color: #1d4ed8 !important;
      font-weight: 600 !important;
    }
    ::ng-deep .delivered {
      color: #15803d !important;
      font-weight: 600 !important;
    }
    ::ng-deep .cancelled {
      color: #b91c1c !important;
      font-weight: 600 !important;
    }
  `]
})
export class AdminOrdersComponent implements OnInit, AfterViewInit {
  dataSource = new MatTableDataSource<Order>([]);
  loading = true;
  searchQuery = '';
  statusFilter = 'all';

  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  displayedColumns: string[] = [
    'orderId',
    'customer',
    'items',
    'total',
    'status',
    'actions'
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private orderService: OrderService, private router: Router) { }

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.loadOrders();
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.sortingDataAccessor = (item: Order, property: string) => {
      switch (property) {
        case 'createdAt': return new Date(item.createdAt).getTime();
        case 'total': return item.total;
        case 'status': return item.status.toLowerCase();
        default: return (item as any)[property];
      }
    };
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

  loadOrders(): void {
    this.loading = true;
    this.orderService.getAllOrdersAdmin().subscribe({
      next: (orders: Order[]) => {
        this.dataSource.data = orders || [];

        setTimeout(() => {
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.applyFilter();
        });

        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading admin orders:', err);
        this.showToast('Could not load orders history from database. Check server connection.', 'error');
        this.loading = false;
      }
    });
  }

  applyFilter(): void {
    const q = this.searchQuery.toLowerCase().trim();
    const status = this.statusFilter;

    this.dataSource.filterPredicate = (order: Order, filter: string): boolean => {
      const buyerName = order.user?.name || '';
      const buyerEmail = order.user?.email || '';
      const matchesSearch =
        order.id.toLowerCase().includes(q) ||
        buyerName.toLowerCase().includes(q) ||
        buyerEmail.toLowerCase().includes(q);

      const matchesStatus =
        status === 'all' ||
        order.status.toLowerCase() === status.toLowerCase();

      return matchesSearch && matchesStatus;
    };

    this.dataSource.filter = `${q}_${status}`;

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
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

  getItemsCount(order: Order): number {
    if (!order.items) return 0;
    return order.items.reduce((acc, curr) => acc + curr.quantity, 0);
  }

  getStatusClasses(status: string): string {
    return status.toLowerCase();
  }

  // Update order status action
  changeStatus(order: Order, newStatus: string): void {
    const oldStatus = order.status;

    this.orderService.updateOrderStatusAdmin(order.id, newStatus).subscribe({
      next: (res) => {
        order.status = newStatus;
        this.showToast(`Order status updated to "${newStatus.toUpperCase()}" successfully.`);
        this.applyFilter();
      },
      error: (err) => {
        console.error('Failed to change order status:', err);
        this.showToast(err.error?.error || 'Failed to change the order fulfillment status.', 'error');
        // Reset the value locally
        this.loadOrders();
      }
    });
  }

  // Redirect to full order detail page
  viewOrderReceipt(order: Order): void {
    this.router.navigate(['/admin/orders', order.id]);
  }
}
