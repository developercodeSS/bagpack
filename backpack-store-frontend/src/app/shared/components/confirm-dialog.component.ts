import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  actionType?: 'delete' | 'confirm' | 'warning' | 'info';
  isDestructive?: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  template: `
    <div class="p-6 font-sans select-none max-w-sm">
      <!-- Title with Dynamically Themed Custom SVG Icon -->
      <div class="flex items-center gap-3 mb-3">
        <div class="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
             [ngClass]="getTheme().iconBg">
          
          <!-- Warning Triangle for Destructive/Delete -->
          <svg *ngIf="getTheme().iconType === 'delete'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>

          <!-- Checkmark Circle for Confirm/Success -->
          <svg *ngIf="getTheme().iconType === 'confirm'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>

          <!-- Alert Circle for Warning -->
          <svg *ngIf="getTheme().iconType === 'warning'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>

          <!-- Info Circle for Info -->
          <svg *ngIf="getTheme().iconType === 'info'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="16" x2="12" y2="12"/>
            <line x1="12" y1="8" x2="12.01" y2="8"/>
          </svg>

        </div>
        <h3 class="text-[17px] font-bold text-[#111] m-0 leading-none">{{ data.title }}</h3>
      </div>

      <!-- Message text prompt -->
      <p class="text-[13px] text-[#555] leading-relaxed mb-6">
        {{ data.message }}
      </p>

      <!-- CTA buttons console -->
      <div class="flex justify-end gap-3.5">
        <button mat-stroked-button (click)="onCancel()" 
                class="piccollo-material-btn-stroked !font-semibold !rounded-lg !h-[36px] !text-[12.5px]">
          {{ data.cancelText || 'Cancel' }}
        </button>
        <button mat-flat-button (click)="onConfirm()"
                [ngClass]="getTheme().btnBg"
                class="!font-semibold !rounded-lg !h-[36px] !text-[12.5px] px-4 shadow-sm border-0 cursor-pointer">
          {{ data.confirmText || 'Confirm' }}
        </button>
      </div>
    </div>
  `
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) { }

  getTheme() {
    const type = this.data.actionType || (this.data.isDestructive ? 'delete' : 'info');
    switch (type) {
      case 'delete':
        return {
          iconBg: 'bg-rose-50 text-rose-600 border border-rose-100',
          btnBg: '!bg-[#c0392b] hover:!bg-[#a93226] !text-white',
          iconType: 'delete'
        };
      case 'confirm':
        return {
          iconBg: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
          btnBg: '!bg-[#1c3829] hover:!bg-[#152a1f] !text-white',
          iconType: 'confirm'
        };
      case 'warning':
        return {
          iconBg: 'bg-amber-50 text-amber-700 border border-amber-100',
          btnBg: '!bg-amber-600 hover:!bg-amber-700 !text-white',
          iconType: 'warning'
        };
      case 'info':
      default:
        return {
          iconBg: 'bg-blue-50 text-blue-700 border border-blue-100',
          btnBg: '!bg-blue-600 hover:!bg-blue-700 !text-white',
          iconType: 'info'
        };
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }
}
