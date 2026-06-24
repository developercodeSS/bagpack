import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { OrderService } from '../../../shared/services/order.service';

@Component({
  selector: 'app-admin-user-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule
  ],
  template: `
    <div class="overflow-hidden flex flex-col max-h-[90vh] font-sans piccollo-modal-material-overrides">
      <!-- Dialog Header -->
      <div class="flex items-center justify-between p-6 border-b border-brand-border/40 bg-brand-cream/30 shrink-0">
        <div class="flex flex-col">
          <h2 mat-dialog-title class="!m-0 !p-0 font-display text-lg font-bold text-[#111] leading-tight !flex">
            {{ data.mode === 'create' ? 'Register New User' : 'Edit User Profile' }}
          </h2>
          <span class="text-[11.5px] text-[#777] mt-0.5">
            {{ data.mode === 'create' ? 'Fill out all credentials to register a new user in system database.' : 'Update database records for this user registry.' }}
          </span>
        </div>
        <button mat-icon-button mat-dialog-close class="text-gray-400 hover:text-gray-700 cursor-pointer">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <!-- Dialog Content -->
      <mat-dialog-content class="!p-6 !m-0 overflow-y-auto space-y-6 flex-1">
        
        <!-- Section 1: General Details -->
        <div class="space-y-4">
          <h3 class="text-[11.5px] font-bold text-brand-green uppercase tracking-wider border-b border-gray-100 pb-1.5 leading-none">General Credentials</h3>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
            <!-- Name -->
            <div class="flex flex-col gap-1.5 w-full">
              <label class="text-[12px] font-semibold text-gray-700">Full Name <span class="text-red-500">*</span></label>
              <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                <input matInput type="text" [(ngModel)]="userForm.name" placeholder="e.g. Bessie Cooper" required>
              </mat-form-field>
            </div>

            <!-- Email -->
            <div class="flex flex-col gap-1.5 w-full">
              <label class="text-[12px] font-semibold text-gray-700">Email Address <span class="text-red-500">*</span></label>
              <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                <input matInput type="email" [(ngModel)]="userForm.email" placeholder="email&#64;example.com" required>
              </mat-form-field>
            </div>

            <!-- Password -->
            <div class="flex flex-col gap-1.5 w-full">
              <label class="text-[12px] font-semibold text-gray-700">
                Password
                @if (data.mode === 'create') {
                  <span class="text-red-500">*</span>
                } @else {
                  <span class="text-gray-400 font-normal">(Leave blank to keep unchanged)</span>
                }
              </label>
              <mat-form-field class="w-full" appearance="outline">
                <input matInput type="password" [(ngModel)]="userForm.password" placeholder="••••••••">
                <mat-hint class="text-[10px] leading-none block mt-0.5 text-gray-400">
                  {{ data.mode === 'create' ? 'Must be at least 6 characters' : 'Leave blank unless resetting' }}
                </mat-hint>
              </mat-form-field>
            </div>

            <!-- Role -->
            <div class="flex flex-col gap-1.5 w-full">
              <label class="text-[12px] font-semibold text-gray-700">Security Clearance / Role <span class="text-red-500">*</span></label>
              <mat-form-field class="w-full" appearance="outline" subscriptSizing="dynamic">
                <mat-select [(ngModel)]="userForm.role" placeholder="Select Role">
                  <mat-option value="user">Standard User (Member)</mat-option>
                  <mat-option value="admin">Administrator (Superuser)</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
          </div>
        </div>

        <!-- Section 2: Contact Info -->
        <div class="space-y-4">
          <h3 class="text-[11.5px] font-bold text-brand-green uppercase tracking-wider border-b border-gray-100 pb-1.5 leading-none">Contact & Biological Info</h3>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
            <!-- Phone -->
            <div class="flex flex-col gap-1.5 w-full">
              <label class="text-[12px] font-semibold text-gray-700">Phone Number</label>
              <mat-form-field class="w-full" appearance="outline" subscriptSizing="dynamic">
                <input matInput type="text" [(ngModel)]="userForm.phone" placeholder="e.g. +1 (555) 123-4567">
              </mat-form-field>
            </div>

            <!-- DOB -->
            <div class="flex flex-col gap-1.5 w-full">
              <label class="text-[12px] font-semibold text-gray-700">Date of Birth</label>
              <mat-form-field class="w-full" appearance="outline" subscriptSizing="dynamic">
                <input matInput type="date" [(ngModel)]="userForm.dob" class="uppercase-placeholder">
              </mat-form-field>
            </div>
          </div>
        </div>

        <!-- Section 3: Notification Preferences -->
        <div class="space-y-4">
          <h3 class="text-[11.5px] font-bold text-brand-green uppercase tracking-wider border-b border-gray-100 pb-1.5 leading-none">Subscription & Notifications</h3>
          
          <div class="grid grid-cols-1 sm:grid-cols-1 gap-4">
            <!-- Order Updates -->
            <div class="flex items-start p-3 bg-brand-cream/20 hover:bg-brand-cream/40 border border-brand-border/40 hover:border-brand-border rounded-xl transition-all">
              <mat-checkbox [(ngModel)]="userForm.orderUpdates" class="piccollo-modal-checkbox w-full">
                <div class="flex flex-col ml-1.5">
                  <span class="text-[13px] font-bold text-[#111] leading-none">Order Updates</span>
                  <span class="text-[10.5px] text-[#888] mt-1.5 leading-snug whitespace-normal">Notify about item dispatch and delivery events.</span>
                </div>
              </mat-checkbox>
            </div>

            <!-- Promotions -->
            <div class="flex items-start p-3 bg-brand-cream/20 hover:bg-brand-cream/40 border border-brand-border/40 hover:border-brand-border rounded-xl transition-all">
              <mat-checkbox [(ngModel)]="userForm.promotions" class="piccollo-modal-checkbox w-full">
                <div class="flex flex-col ml-1.5">
                  <span class="text-[13px] font-bold text-[#111] leading-none">Sales & Promotions</span>
                  <span class="text-[10.5px] text-[#888] mt-1.5 leading-snug whitespace-normal">Notify about sales events and voucher codes.</span>
                </div>
              </mat-checkbox>
            </div>

            <!-- Restocks -->
            <div class="flex items-start p-3 bg-brand-cream/20 hover:bg-brand-cream/40 border border-brand-border/40 hover:border-brand-border rounded-xl transition-all">
              <mat-checkbox [(ngModel)]="userForm.restocks" class="piccollo-modal-checkbox w-full">
                <div class="flex flex-col ml-1.5">
                  <span class="text-[13px] font-bold text-[#111] leading-none">Restock Triggers</span>
                  <span class="text-[10.5px] text-[#888] mt-1.5 leading-snug whitespace-normal">Notify when out-of-stock items return to store.</span>
                </div>
              </mat-checkbox>
            </div>

            <!-- Newsletter -->
            <div class="flex items-start p-3 bg-brand-cream/20 hover:bg-brand-cream/40 border border-brand-border/40 hover:border-brand-border rounded-xl transition-all">
              <mat-checkbox [(ngModel)]="userForm.newsletter" class="piccollo-modal-checkbox w-full">
                <div class="flex flex-col ml-1.5">
                  <span class="text-[13px] font-bold text-[#111] leading-none">Monthly Newsletter</span>
                  <span class="text-[10.5px] text-[#888] mt-1.5 leading-snug whitespace-normal">Subscribe to Piccollo lifestyle blog digest.</span>
                </div>
              </mat-checkbox>
            </div>
          </div>
        </div>

      </mat-dialog-content>

      <!-- Dialog Footer -->
      <mat-dialog-actions class="p-6 !border-t !border-brand-border/40 bg-brand-cream/20 flex items-center justify-end gap-3 shrink-0 !min-h-0">
        <button mat-stroked-button mat-dialog-close class="piccollo-dialog-cancel-btn">
          Cancel
        </button>
        <button mat-flat-button (click)="submitForm()" [disabled]="formSubmitting" class="piccollo-dialog-submit-btn">
          @if (formSubmitting) {
            <div class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block align-middle mr-1.5"></div>
            Saving changes...
          } @else {
            {{ data.mode === 'create' ? 'Register User' : 'Save Details' }}
          }
        </button>
      </mat-dialog-actions>
    </div>
  `
})
export class AdminUserDialogComponent implements OnInit {
  formSubmitting = false;
  userForm = {
    name: '',
    email: '',
    password: '',
    role: 'user',
    phone: '',
    dob: '',
    orderUpdates: true,
    promotions: false,
    restocks: true,
    newsletter: false
  };

  constructor(
    private orderService: OrderService,
    private dialogRef: MatDialogRef<AdminUserDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { mode: 'create' | 'edit'; user: any; userId?: string }
  ) { }

  ngOnInit(): void {
    if (this.data.user) {
      this.userForm = { ...this.data.user };
    }
  }

  submitForm(): void {
    // Basic validations
    if (!this.userForm.name.trim()) {
      alert('Please enter a valid full name.');
      return;
    }
    if (!this.userForm.email.trim() || !this.userForm.email.includes('@')) {
      alert('Please enter a valid email address.');
      return;
    }
    if (this.data.mode === 'create' && (!this.userForm.password || this.userForm.password.length < 6)) {
      alert('Password is required and must be at least 6 characters long.');
      return;
    }

    this.formSubmitting = true;

    // Clean data format mapping
    const payload: any = {
      name: this.userForm.name.trim(),
      email: this.userForm.email.trim().toLowerCase(),
      role: this.userForm.role,
      phone: this.userForm.phone.trim() || null,
      dob: this.userForm.dob ? new Date(this.userForm.dob).toISOString() : null,
      orderUpdates: this.userForm.orderUpdates,
      promotions: this.userForm.promotions,
      restocks: this.userForm.restocks,
      newsletter: this.userForm.newsletter
    };

    if (this.userForm.password.trim()) {
      payload.password = this.userForm.password.trim();
    }

    if (this.data.mode === 'create') {
      this.orderService.createUserAdmin(payload).subscribe({
        next: (res) => {
          this.dialogRef.close({ success: true, message: `User "${res.user.name}" registered successfully.` });
        },
        error: (err) => {
          console.error('Failed to register user:', err);
          alert(err.error?.error || 'Registration failed. Check if email is already taken.');
          this.formSubmitting = false;
        }
      });
    } else {
      if (this.data.userId) {
        this.orderService.updateUserAdmin(this.data.userId, payload).subscribe({
          next: (res) => {
            this.dialogRef.close({ success: true, message: `User details for "${res.user.name}" saved successfully.` });
          },
          error: (err) => {
            console.error('Failed to save details:', err);
            alert(err.error?.error || 'Failed to update user details in database.');
            this.formSubmitting = false;
          }
        });
      }
    }
  }
}
