import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { OrderService } from '../../../shared/services/order.service';

@Component({
  selector: 'app-admin-coupon-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatButtonModule
  ],
  template: `
    <div class="overflow-hidden flex flex-col max-h-[90vh] font-sans piccollo-modal-material-overrides">
      <!-- Dialog Header -->
      <div class="flex items-center justify-between p-6 border-b border-brand-border/40 bg-brand-cream/30 shrink-0">
        <div class="flex flex-col">
          <h2 mat-dialog-title class="!m-0 !p-0 font-display text-lg font-bold text-[#111] leading-tight !flex">
            {{ data.mode === 'create' ? 'New Promotional Coupon' : 'Edit Coupon Specifications' }}
          </h2>
          <span class="text-[11.5px] text-[#777] mt-0.5">
            Configure discount rules, cart limits, and expiration deadlines.
          </span>
        </div>
        <button mat-icon-button mat-dialog-close class="text-gray-400 hover:text-gray-700 cursor-pointer">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <!-- Dialog Content -->
      <mat-dialog-content class="!p-6 !m-0 overflow-y-auto space-y-6 flex-1">
        <form #couponForm="ngForm" class="space-y-4">
          
          <!-- Promo Code string -->
          <div class="flex flex-col gap-1.5 w-full">
            <label class="text-[12px] font-semibold text-gray-700">Promo Code String <span class="text-red-500">*</span></label>
            <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
              <input matInput type="text" [(ngModel)]="couponData.code" name="code" placeholder="e.g. WELCOME15, WINTER2026" required class="uppercase font-mono tracking-wider">
            </mat-form-field>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
            <!-- Discount Type selection -->
            <div class="flex flex-col gap-1.5 w-full">
              <label class="text-[12px] font-semibold text-gray-700">Discount Model <span class="text-red-500">*</span></label>
              <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                <mat-select [(ngModel)]="couponData.type" name="type" placeholder="Select Type">
                  <mat-option value="percentage">Percentage Discount (%)</mat-option>
                  <mat-option value="fixed">Fixed Flat Discount ($)</mat-option>
                </mat-select>
              </mat-form-field>
            </div>

            <!-- Discount Value -->
            <div class="flex flex-col gap-1.5 w-full">
              <label class="text-[12px] font-semibold text-gray-700">Discount Value <span class="text-red-500">*</span></label>
              <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                <input matInput type="number" [(ngModel)]="couponData.value" name="value" placeholder="e.g. 15 or 25.00" required min="0.01">
              </mat-form-field>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
            <!-- Minimum Order Amount -->
            <div class="flex flex-col gap-1.5 w-full">
              <label class="text-[12px] font-semibold text-gray-700">Minimum Order Subtotal ($)</label>
              <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                <input matInput type="number" [(ngModel)]="couponData.minAmount" name="minAmount" placeholder="None" min="0">
              </mat-form-field>
            </div>

            <!-- Expiration Date -->
            <div class="flex flex-col gap-1.5 w-full">
              <label class="text-[12px] font-semibold text-gray-700">Expiration Date</label>
              <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                <input matInput type="date" [(ngModel)]="couponData.expiresAt" name="expiresAt">
              </mat-form-field>
            </div>
          </div>

          <!-- Active slide toggle -->
          <div class="flex items-center gap-3 py-2 border-t border-gray-100 mt-4">
            <mat-slide-toggle [(ngModel)]="couponData.isActive" name="isActive" color="primary"></mat-slide-toggle>
            <span class="text-[12.5px] text-[#444] font-medium select-none">
              Make this coupon active and usable by customers immediately
            </span>
          </div>

        </form>
      </mat-dialog-content>

      <!-- Dialog Footer -->
      <mat-dialog-actions class="p-6 !border-t !border-brand-border/40 bg-brand-cream/20 flex items-center justify-end gap-3 shrink-0 !min-h-0">
        <button mat-stroked-button mat-dialog-close class="piccollo-dialog-cancel-btn">
          Cancel
        </button>
        <button mat-flat-button (click)="submitForm()" [disabled]="formSubmitting" class="piccollo-dialog-submit-btn">
          <ng-container *ngIf="formSubmitting; else saveBtnText">
            <div class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block align-middle mr-1.5"></div>
            Saving details...
          </ng-container>
          <ng-template #saveBtnText>
            {{ data.mode === 'create' ? 'Create Coupon' : 'Save Specifications' }}
          </ng-template>
        </button>
      </mat-dialog-actions>
    </div>
  `
})
export class AdminCouponDialogComponent implements OnInit {
  formSubmitting = false;
  couponData = {
    code: '',
    type: 'percentage' as 'percentage' | 'fixed',
    value: 0,
    minAmount: null as number | null,
    expiresAt: '' as string | null,
    isActive: true
  };

  constructor(
    private orderService: OrderService,
    private dialogRef: MatDialogRef<AdminCouponDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { mode: 'create' | 'edit'; coupon: any; couponId?: string }
  ) {}

  ngOnInit(): void {
    if (this.data.coupon) {
      this.couponData = {
        code: this.data.coupon.code,
        type: this.data.coupon.type,
        value: this.data.coupon.value,
        minAmount: this.data.coupon.minAmount,
        expiresAt: this.data.coupon.expiresAt ? this.data.coupon.expiresAt.substring(0, 10) : '',
        isActive: this.data.coupon.isActive
      };
    }
  }

  submitForm(): void {
    const code = this.couponData.code.trim().toUpperCase();
    if (!code) {
      alert('Please enter a valid coupon code.');
      return;
    }
    if (this.couponData.value === undefined || this.couponData.value <= 0) {
      alert('Discount value must be a positive number.');
      return;
    }

    this.formSubmitting = true;

    const payload = {
      code,
      type: this.couponData.type,
      value: this.couponData.value,
      minAmount: this.couponData.minAmount || null,
      expiresAt: this.couponData.expiresAt || null,
      isActive: this.couponData.isActive
    };

    if (this.data.mode === 'create') {
      this.orderService.createCouponAdmin(payload).subscribe({
        next: (res) => {
          this.dialogRef.close({ success: true, message: `Coupon "${code}" created successfully.` });
        },
        error: (err) => {
          console.error('Failed to create coupon:', err);
          alert(err.error?.error || 'Failed to create coupon code. Check if code already exists.');
          this.formSubmitting = false;
        }
      });
    } else {
      if (this.data.couponId) {
        this.orderService.updateCouponAdmin(this.data.couponId, payload).subscribe({
          next: () => {
            this.dialogRef.close({ success: true, message: `Coupon "${code}" details updated successfully.` });
          },
          error: (err) => {
            console.error('Failed to update coupon:', err);
            alert(err.error?.error || 'Failed to save coupon details in database.');
            this.formSubmitting = false;
          }
        });
      }
    }
  }
}
