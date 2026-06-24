import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { OrderService } from '../../../shared/services/order.service';
import { AdminUserDialogComponent } from './user-dialog.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog.component';

interface DBUser {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  dob: string | null;
  orderUpdates: boolean;
  promotions: boolean;
  restocks: boolean;
  newsletter: boolean;
  createdAt: string;
  updatedAt: string;
}

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatMenuModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDialogModule,
    MatButtonModule
  ],
  template: `
    <div class="space-y-6 animate-[fadeIn_0.35s_ease-out] max-w-full overflow-hidden">
      
      <!-- Top Actions Console Bar -->
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-brand-border/40 shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
        <!-- Title with count badge -->
        <div class="flex items-center gap-2.5">
          <h1 class="font-display text-[22px] tracking-wide text-[#111] font-semibold m-0 leading-none">User Database</h1>
          <span class="px-2.5 py-1 bg-brand-cream/60 text-brand-green font-sans text-[11px] font-bold rounded-full select-none">
            {{ dataSource.data.length }} total
          </span>
        </div>

        <!-- Right Side controls (Search, filter, add button) -->
        <div class="flex lg:flex-nowrap flex-wrap items-center gap-3 w-full md:w-auto">
          <!-- Material Search Bar (Without Floating Label) -->
          <mat-form-field class="w-full sm:w-60 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
            <input matInput type="text" [(ngModel)]="searchQuery" (input)="applyFilter()" placeholder="Search Name, Email, Phone...">
            <span matPrefix class="mr-2 text-gray-400 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </span>
          </mat-form-field>
          
          <!-- Material Role Filter Dropdown (Without Floating Label) -->
          <mat-form-field class="w-full sm:w-44 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
            <mat-select [(ngModel)]="roleFilter" (selectionChange)="applyFilter()" placeholder="Filter by Role">
              <mat-option value="all">All Roles</mat-option>
              <mat-option value="admin">Administrators</mat-option>
              <mat-option value="user">Standard Users</mat-option>
            </mat-select>
          </mat-form-field>
          
          <!-- Material + Add User Button -->
          <button mat-stroked-button (click)="openAddModal()" class="piccollo-material-btn-stroked whitespace-nowrap">
            <span class="text-base mr-1">+</span> Add New User
          </button>
        </div>
      </div>

      <!-- Action outcome feedback toast -->
      @if (toastMessage) {
        <div class="p-4 rounded-xl flex items-start gap-3 animate-[slideIn_0.25s_ease-out] shadow-sm"
             [ngClass]="toastType === 'success' ? 'bg-[#edf7ed] border border-[#c3e6cb] text-[#1e4620]' : 'bg-[#fdf0f0] border border-[#f5c6cb] text-[#721c24]'">
          <svg class="shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            @if (toastType === 'success') {
              <polyline points="20 6 9 17 4 12"/>
            } @else {
              <line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            }
          </svg>
          <div class="flex-1 min-w-0">
            <p class="text-[12.5px] font-semibold truncate">{{ toastType === 'success' ? 'Success' : 'Error' }}</p>
            <p class="text-[12px] opacity-90 mt-0.5">{{ toastMessage }}</p>
          </div>
          <button (click)="toastMessage = ''" class="text-current opacity-60 hover:opacity-100 p-0.5 transition-opacity bg-transparent border-0 cursor-pointer">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      }

      <!-- Grid Table Container -->
      <div class="bg-white rounded-xl border border-brand-border/40 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
        
        <!-- Table Loading state -->
        @if (loading) {
          <div class="flex flex-col items-center justify-center py-20 space-y-4 animate-pulse">
            <div class="w-10 h-10 border-4 border-brand-green/30 border-t-brand-green rounded-full animate-spin"></div>
            <p class="text-brand-green font-medium text-[13px] tracking-wide">Loading user database...</p>
          </div>
        } @else {
          <!-- Scrollable Material Data Table -->
          <div class="overflow-x-auto rounded-lg">
            <table mat-table [dataSource]="dataSource" matSort class="w-full piccollo-high-fidelity-table select-none">
              

              <!-- User Name & Avatar Column -->
              <ng-container matColumnDef="user">
                <th mat-header-cell *matHeaderCellDef mat-sort-header="name" class="min-w-[180px] px-4">User Details</th>
                <td mat-cell *matCellDef="let user" class="px-4 py-3">
                  <div class="flex items-center gap-3">
                    <!-- Initials Fallback Portrait Avatar -->
                    <div class="w-9 h-9 rounded-full bg-brand-cream/80 text-brand-green font-display text-[12px] font-bold flex items-center justify-center border border-brand-border/40 shrink-0 shadow-sm">
                      {{ getInitials(user.name) }}
                    </div>
                    
                    <div class="flex flex-col">
                      <span class="text-[13.5px] font-semibold text-[#111] leading-snug">{{ user.name }}</span>
                      <span class="text-[11px] text-[#888] font-medium mt-0.5 flex items-center gap-1.5">
                        <span class="w-1.5 h-1.5 rounded-full" [ngClass]="user.role === 'admin' ? 'bg-amber-500' : 'bg-brand-green'"></span>
                        ID: {{ user.id.substring(0, 8) }}...
                      </span>
                    </div>
                  </div>
                </td>
              </ng-container>

              <!-- Email Address Column -->
              <ng-container matColumnDef="email">
                <th mat-header-cell *matHeaderCellDef mat-sort-header="email" class="px-4">Email Address</th>
                <td mat-cell *matCellDef="let user" class="px-4 py-3 font-sans text-[13px] text-[#555] font-medium">
                  {{ user.email }}
                </td>
              </ng-container>

              <!-- Phone Number Column -->
              <ng-container matColumnDef="phone">
                <th mat-header-cell *matHeaderCellDef class="px-4">Phone Number</th>
                <td mat-cell *matCellDef="let user" class="px-4 py-3 font-sans text-[12.5px] text-[#555]">
                  {{ user.phone || '—' }}
                </td>
              </ng-container>

              <!-- Date of Birth Column -->
              <ng-container matColumnDef="dob">
                <th mat-header-cell *matHeaderCellDef class="px-4">Date of Birth</th>
                <td mat-cell *matCellDef="let user" class="px-4 py-3 font-sans text-[12.5px] text-[#555]">
                  {{ formatDate(user.dob) }}
                </td>
              </ng-container>

              <!-- User Role Column -->
              <ng-container matColumnDef="role">
                <th mat-header-cell *matHeaderCellDef mat-sort-header="role" class="px-4">Role</th>
                <td mat-cell *matCellDef="let user" class="px-4 py-3">
                  <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold tracking-wide border"
                        [ngClass]="user.role === 'admin' ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-brand-tint border-brand-green/10 text-brand-green'">
                    {{ user.role === 'admin' ? 'Administrator' : 'Standard User' }}
                  </span>
                </td>
              </ng-container>


              <!-- Add Date Column -->
              <ng-container matColumnDef="date">
                <th mat-header-cell *matHeaderCellDef mat-sort-header="createdAt" class="px-4">Registered Date</th>
                <td mat-cell *matCellDef="let user" class="px-4 py-3 font-sans text-[13px] text-[#777]">
                  {{ formatDate(user.createdAt) }}
                </td>
              </ng-container>

              <!-- Actions Dot Menu Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef class="w-16 px-4 text-center">Actions</th>
                <td mat-cell *matCellDef="let user" class="w-16 px-4 py-3 text-center">
                  <button mat-icon-button [matMenuTriggerFor]="actionsMenu" class="piccollo-table-action-btn select-none">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="mx-auto !w-4">
                      <circle cx="12" cy="5" r="1.25" fill="currentColor"/><circle cx="12" cy="12" r="1.25" fill="currentColor"/><circle cx="12" cy="19" r="1.25" fill="currentColor"/>
                    </svg>
                  </button>
                  <mat-menu #actionsMenu="matMenu" xPosition="before" class="piccollo-profile-mat-menu">
                    <button mat-menu-item (click)="openEditModal(user)">
                      <svg class="inline-block mr-2" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                      <span>Edit Details</span>
                    </button>
                    @if (user.role === 'user') {
                      <button mat-menu-item (click)="toggleRoleDirectly(user, 'admin')">
                        <svg class="inline-block mr-2 text-amber-600" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        <span>Promote to Admin</span>
                      </button>
                    } @else {
                      <button mat-menu-item (click)="toggleRoleDirectly(user, 'user')">
                        <svg class="inline-block mr-2 text-gray-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                        <span>Demote to User</span>
                      </button>
                    }
                    <hr class="my-1 border-gray-100">
                    <button mat-menu-item (click)="deleteUserAccount(user)" class="logout-item">
                      <svg class="inline-block mr-2" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      <span>Delete User</span>
                    </button>
                  </mat-menu>
                </td>
              </ng-container>

              <!-- Header and Row Structure definitions -->
              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="hover:bg-brand-cream/5 transition-colors border-b border-[#eaeaea]"></tr>
            </table>

            <!-- Empty filter search result state -->
            @if (dataSource.filteredData.length === 0) {
              <div class="py-16 text-center bg-white">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ccc" stroke-width="2" stroke-linecap="round" class="mx-auto mb-3">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <h4 class="font-display text-[16px] text-[#555] tracking-wide">No Accounts Found</h4>
                <p class="font-sans text-[12.5px] text-[#999] mt-0.5">We couldn't find any accounts matching: "{{ searchQuery }}".</p>
              </div>
            }
          </div>

          <!-- Beautiful Material Paginator -->
          <mat-paginator [pageSizeOptions]="[5, 10, 20]"
                         [pageSize]="10"
                         showFirstLastButtons
                         class="piccollo-paginator">
          </mat-paginator>
        }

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
  `]
})
export class AdminUsersComponent implements OnInit, AfterViewInit {
  // MatTable variables
  dataSource = new MatTableDataSource<DBUser>([]);
  loading = true;
  searchQuery = '';
  roleFilter = 'all';



  // Toast status states
  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  displayedColumns: string[] = [
    'user',
    'email',
    'phone',
    'dob',
    'role',
    'date',
    'actions'
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private orderService: OrderService, private dialog: MatDialog) { }

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.loadUsers();
    }
  }

  ngAfterViewInit(): void {
    // Configure sort accessor custom logic for name mapping
    this.dataSource.sortingDataAccessor = (item: DBUser, property: string) => {
      switch (property) {
        case 'name': return item.name.toLowerCase();
        case 'email': return item.email.toLowerCase();
        case 'role': return item.role.toLowerCase();
        case 'createdAt': return new Date(item.createdAt).getTime();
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

  loadUsers(): void {
    this.loading = true;
    this.orderService.getAllUsersAdmin().subscribe({
      next: (res: any[]) => {
        const usersList: DBUser[] = (res || []).map((u) => ({
          id: u.id,
          name: u.name || 'Anonymous User',
          email: u.email || 'no-email@example.com',
          role: u.role || 'user',
          phone: u.phone || null,
          dob: u.dob || null,
          orderUpdates: u.orderUpdates !== undefined ? Boolean(u.orderUpdates) : true,
          promotions: u.promotions !== undefined ? Boolean(u.promotions) : false,
          restocks: u.restocks !== undefined ? Boolean(u.restocks) : true,
          newsletter: u.newsletter !== undefined ? Boolean(u.newsletter) : false,
          createdAt: u.createdAt || new Date().toISOString(),
          updatedAt: u.updatedAt || new Date().toISOString(),
        }));

        this.dataSource.data = usersList;

        // Re-bind paginator and sort
        setTimeout(() => {
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.applyFilter();
        });

        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading users list from real DB:', err);
        this.showToast('Could not load user accounts from database. Check server connection.', 'error');
        this.loading = false;
      }
    });
  }

  applyFilter(): void {
    const q = this.searchQuery.toLowerCase().trim();
    const role = this.roleFilter;

    this.dataSource.filterPredicate = (user: DBUser, filter: string): boolean => {
      // 1. Text filter (Name, Email, Phone)
      const matchesSearch =
        user.name.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        !!(user.phone && user.phone.toLowerCase().includes(q));

      // 2. Role filter
      const matchesRole =
        role === 'all' ||
        user.role.toLowerCase() === role.toLowerCase();

      return matchesSearch && matchesRole;
    };

    // Trigger filter refresh by updating the token string
    this.dataSource.filter = `${q}_${role}`;

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }


  getInitials(name: string): string {
    return name
      .split(' ')
      .filter(n => n.length > 0)
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'U';
  }

  formatDate(dateStr?: string | null): string {
    if (!dateStr) return '—';
    const dateObj = new Date(dateStr);
    return dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  // Role toggle quick actions
  toggleRoleDirectly(user: DBUser, newRole: 'admin' | 'user'): void {
    this.orderService.updateUserRoleAdmin(user.id, newRole).subscribe({
      next: (res) => {
        user.role = newRole;
        this.showToast(`User ${user.name} promoted to ${newRole === 'admin' ? 'Administrator' : 'Standard User'} successfully.`);
        this.applyFilter();
      },
      error: (err) => {
        console.error('Failed to change user role:', err);
        this.showToast(err.error?.error || 'Failed to update user security permissions.', 'error');
      }
    });
  }

  // Delete User Action
  deleteUserAccount(user: DBUser): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: {
        title: 'Delete User Account',
        message: `Are you sure you want to permanently delete the user account for "${user.name}"? This action is irreversible.`,
        confirmText: 'Delete Account',
        cancelText: 'Cancel',
        actionType: 'delete'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.orderService.deleteUserAdmin(user.id).subscribe({
          next: (res) => {
            this.showToast(`Account for ${user.name} deleted successfully.`);
            this.loadUsers(); // Refresh data
          },
          error: (err) => {
            console.error('Failed to delete account:', err);
            this.showToast(err.error?.error || 'Failed to delete the user account from the system.', 'error');
          }
        });
      }
    });
  }

  // Add / Edit Modal Controls using Angular Material Dialog
  openAddModal(): void {
    const dialogRef = this.dialog.open(AdminUserDialogComponent, {
      width: '650px',
      maxHeight: '90vh',
      panelClass: 'piccollo-material-dialog-panel',
      data: {
        mode: 'create',
        user: {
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
        }
      }
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res && res.success) {
        this.showToast(res.message);
        this.loadUsers();
      }
    });
  }

  openEditModal(user: DBUser): void {
    const dialogRef = this.dialog.open(AdminUserDialogComponent, {
      width: '650px',
      maxHeight: '90vh',
      panelClass: 'piccollo-material-dialog-panel',
      data: {
        mode: 'edit',
        userId: user.id,
        user: {
          name: user.name,
          email: user.email,
          password: '',
          role: user.role,
          phone: user.phone || '',
          dob: user.dob ? user.dob.split('T')[0] : '', // YYYY-MM-DD
          orderUpdates: user.orderUpdates,
          promotions: user.promotions,
          restocks: user.restocks,
          newsletter: user.newsletter
        }
      }
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res && res.success) {
        this.showToast(res.message);
        this.loadUsers();
      }
    });
  }
}
