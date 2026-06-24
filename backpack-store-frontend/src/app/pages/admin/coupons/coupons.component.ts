import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { OrderService } from '../../../shared/services/order.service';
import { AdminCouponDialogComponent } from './coupon-dialog.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog.component';

interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minAmount: number | null;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

@Component({
  selector: 'app-admin-coupons',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule
  ],
  template: `
    <div class="space-y-6 animate-[fadeIn_0.35s_ease-out] max-w-full overflow-hidden font-sans">
      
      <!-- Top Action Hub Header -->
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-brand-border/40 shadow-[0_2px_8px_rgba(0,0,0,0.01)] shrink-0">
        <div class="flex items-center gap-2.5">
          <h1 class="font-display text-[22px] tracking-wide text-[#111] font-semibold m-0 leading-none">Coupon Codes Directory</h1>
          <span class="px-2.5 py-1 bg-brand-cream/60 text-brand-green font-sans text-[11px] font-bold rounded-full select-none">
            {{ dataSource.data.length }} Coupons
          </span>
        </div>
        
        <div class="flex items-center gap-3 w-full md:w-auto">
          <!-- Search field -->
          <mat-form-field class="w-full sm:w-64 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
            <input matInput type="text" [(ngModel)]="searchQuery" (input)="applyFilter()" placeholder="Search Promo Code...">
            <span matPrefix class="mr-2 text-gray-400 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </span>
          </mat-form-field>

          <!-- + Add Coupon Button -->
          <button mat-flat-button color="primary" (click)="openAddDialog()" class="!h-[40px] !rounded-lg !font-semibold whitespace-nowrap">
            + Create Coupon
          </button>
        </div>
      </div>

      <!-- Action outcome feedback toast -->
      <div *ngIf="toastMessage" class="p-4 rounded-xl flex items-start gap-3 shadow-sm animate-fadeIn"
           [ngClass]="toastType === 'success' ? 'bg-[#edf7ed] border border-[#c3e6cb] text-[#1e4620]' : 'bg-[#fdf0f0] border border-[#f5c6cb] text-[#721c24]'">
        <svg class="shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <circle cx="12" cy="12" r="10"/>
          <polyline *ngIf="toastType === 'success'" points="20 6 9 17 4 12"/>
          <line *ngIf="toastType !== 'success'" x1="12" y1="8" x2="12" y2="12"/><line *ngIf="toastType !== 'success'" x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p class="text-[12.5px] font-semibold flex-1">{{ toastMessage }}</p>
        <button (click)="toastMessage = ''" class="text-current opacity-60 hover:opacity-100 p-0.5 transition-opacity bg-transparent border-0 cursor-pointer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <!-- Material Table Container -->
      <div class="bg-white rounded-xl border border-brand-border/40 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
        <div *ngIf="loading" class="flex flex-col items-center justify-center py-20 space-y-4 animate-pulse">
          <div class="w-10 h-10 border-4 border-brand-green/30 border-t-brand-green rounded-full animate-spin"></div>
          <p class="text-brand-green font-medium text-[13px] tracking-wide">Loading coupon codes database...</p>
        </div>

        <div *ngIf="!loading" class="overflow-x-auto rounded-lg">
          <table mat-table [dataSource]="dataSource" matSort class="w-full piccollo-high-fidelity-table select-none">
            
            <!-- Code Column -->
            <ng-container matColumnDef="code">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="code" class="px-4">Promo Code</th>
              <td mat-cell *matCellDef="let coupon" class="px-4 py-3">
                <span class="px-2.5 py-1 bg-brand-green text-white font-mono text-[12.5px] font-bold rounded shadow-sm tracking-wider uppercase">
                  {{ coupon.code }}
                </span>
              </td>
            </ng-container>

            <!-- Type Column -->
            <ng-container matColumnDef="type">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="type" class="px-4">Discount Type</th>
              <td mat-cell *matCellDef="let coupon" class="px-4 py-3 font-sans text-[13px] text-[#555] font-semibold capitalize">
                {{ coupon.type }}
              </td>
            </ng-container>

            <!-- Value Column -->
            <ng-container matColumnDef="value">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="value" class="px-4">Discount Value</th>
              <td mat-cell *matCellDef="let coupon" class="px-4 py-3 font-sans text-[13px] font-bold text-[#111]">
                {{ coupon.type === 'percentage' ? coupon.value + '%' : (coupon.value | currency) }}
              </td>
            </ng-container>

            <!-- Min Amount Column -->
            <ng-container matColumnDef="minAmount">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="minAmount" class="px-4">Min Order Amount</th>
              <td mat-cell *matCellDef="let coupon" class="px-4 py-3 font-sans text-[13px] text-brand-gold-dark font-semibold">
                {{ coupon.minAmount ? (coupon.minAmount | currency) : 'No Limit' }}
              </td>
            </ng-container>

            <!-- Expiry Date Column -->
            <ng-container matColumnDef="expiresAt">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="expiresAt" class="px-4">Expiration</th>
              <td mat-cell *matCellDef="let coupon" class="px-4 py-3 font-sans text-[12.5px]">
                <span *ngIf="coupon.expiresAt; else noExpiry" [ngClass]="isExpired(coupon) ? 'text-rose-600 font-semibold' : 'text-[#777]'">
                  {{ coupon.expiresAt | date:'mediumDate' }}
                  <span *ngIf="isExpired(coupon)" class="text-[10px] uppercase font-bold ml-1 text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded">Expired</span>
                </span>
                <ng-template #noExpiry><span class="text-[#bbb]">Never</span></ng-template>
              </td>
            </ng-container>

            <!-- Status Toggle Column -->
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="isActive" class="px-4">Status</th>
              <td mat-cell *matCellDef="let coupon" class="px-4 py-3">
                <div class="flex items-center gap-2" (click)="$event.stopPropagation()">
                  <mat-slide-toggle [checked]="coupon.isActive" (change)="toggleStatus(coupon)" color="primary"></mat-slide-toggle>
                  <span class="text-[11.5px] font-bold uppercase tracking-wider" 
                        [ngClass]="coupon.isActive ? 'text-emerald-700' : 'text-gray-400'">
                    {{ coupon.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </div>
              </td>
            </ng-container>

            <!-- Actions Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="w-24 px-4 text-center">Actions</th>
              <td mat-cell *matCellDef="let coupon" class="w-24 px-4 py-3 text-center">
                <div class="flex justify-center items-center gap-1.5" (click)="$event.stopPropagation()">
                  <button (click)="openEditDialog(coupon)" 
                          class="p-2 rounded-lg text-gray-500 hover:text-brand-green hover:bg-brand-cream/50 border-0 bg-transparent cursor-pointer flex items-center justify-center transition-all" 
                          title="Edit Details">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                  </button>
                  <button (click)="deleteCoupon(coupon)" 
                          class="p-2 rounded-lg text-rose-600 hover:text-rose-800 hover:bg-rose-50 border-0 bg-transparent cursor-pointer flex items-center justify-center transition-all" 
                          title="Delete Code">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="hover:bg-brand-cream/5 transition-colors border-b border-[#eaeaea]"></tr>
          </table>

          <!-- Empty Search Results -->
          <div *ngIf="dataSource.filteredData.length === 0" class="py-16 text-center bg-white">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ccc" stroke-width="2" stroke-linecap="round" class="mx-auto mb-3">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <h4 class="font-display text-[15px] text-[#555] tracking-wide">No Promo Codes Found</h4>
            <p class="font-sans text-[12.5px] text-[#999] mt-0.5">We couldn't find any active coupons matching "{{ searchQuery }}".</p>
          </div>

          <!-- Table Paginator -->
          <mat-paginator [pageSizeOptions]="[5, 10, 20]" [pageSize]="10" showFirstLastButtons class="piccollo-paginator"></mat-paginator>
        </div>
      </div>

    </div>
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(5px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fadeIn {
      animation: fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
  `]
})
export class AdminCouponsComponent implements OnInit, AfterViewInit {
  // MatTable vars
  dataSource = new MatTableDataSource<Coupon>([]);
  displayedColumns: string[] = ['code', 'type', 'value', 'minAmount', 'expiresAt', 'status', 'actions'];
  
  loading = true;
  searchQuery = '';

  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private orderService: OrderService, private dialog: MatDialog) {}

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.loadCoupons();
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.sortingDataAccessor = (item: Coupon, property: string) => {
      switch (property) {
        case 'code': return item.code.toLowerCase();
        case 'type': return item.type.toLowerCase();
        case 'value': return item.value;
        case 'minAmount': return item.minAmount || 0;
        case 'expiresAt': return item.expiresAt ? new Date(item.expiresAt).getTime() : 0;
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

  loadCoupons(): void {
    this.loading = true;
    this.orderService.getAllCouponsAdmin().subscribe({
      next: (res) => {
        this.dataSource.data = res || [];
        
        setTimeout(() => {
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.applyFilter();
        });

        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load coupons:', err);
        this.showToast('Could not fetch coupons list from server.', 'error');
        this.loading = false;
      }
    });
  }

  applyFilter(): void {
    const q = this.searchQuery.toLowerCase().trim();
    this.dataSource.filter = q;
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  isExpired(coupon: Coupon): boolean {
    if (!coupon.expiresAt) return false;
    return new Date(coupon.expiresAt).getTime() < Date.now();
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(AdminCouponDialogComponent, {
      width: '600px',
      maxHeight: '90vh',
      panelClass: 'piccollo-material-dialog-panel',
      data: {
        mode: 'create',
        coupon: null
      }
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res && res.success) {
        this.showToast(res.message);
        this.loadCoupons();
      }
    });
  }

  openEditDialog(coupon: Coupon): void {
    const dialogRef = this.dialog.open(AdminCouponDialogComponent, {
      width: '600px',
      maxHeight: '90vh',
      panelClass: 'piccollo-material-dialog-panel',
      data: {
        mode: 'edit',
        couponId: coupon.id,
        coupon: coupon
      }
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res && res.success) {
        this.showToast(res.message);
        this.loadCoupons();
      }
    });
  }

  toggleStatus(coupon: Coupon): void {
    const toggledStatus = !coupon.isActive;
    this.orderService.updateCouponAdmin(coupon.id, { isActive: toggledStatus }).subscribe({
      next: () => {
        coupon.isActive = toggledStatus;
        this.showToast(`Coupon "${coupon.code}" ${toggledStatus ? 'activated' : 'deactivated'} successfully.`);
      },
      error: (err) => {
        console.error('Failed to toggle coupon status:', err);
        this.showToast(err.error?.error || 'Failed to toggle coupon status.', 'error');
      }
    });
  }

  deleteCoupon(coupon: Coupon): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: {
        title: 'Delete Coupon',
        message: `Are you sure you want to permanently delete the promo coupon "${coupon.code}"? This action is irreversible.`,
        confirmText: 'Delete Coupon',
        cancelText: 'Cancel',
        actionType: 'delete'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.orderService.deleteCouponAdmin(coupon.id).subscribe({
          next: () => {
            this.showToast(`Coupon "${coupon.code}" has been deleted.`);
            this.loadCoupons();
          },
          error: (err) => {
            console.error('Failed to delete coupon:', err);
            this.showToast(err.error?.error || 'Failed to delete coupon.', 'error');
          }
        });
      }
    });
  }
}
