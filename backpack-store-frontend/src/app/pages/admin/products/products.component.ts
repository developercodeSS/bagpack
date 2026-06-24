import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { ProductService, Product } from '../../../shared/services/product.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatMenuModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDialogModule,
    RouterLink
  ],
  template: `
    <div class="space-y-6 animate-[fadeIn_0.35s_ease-out] max-w-full overflow-hidden">
      
      <!-- Top Actions Console Bar -->
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-brand-border/40 shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
        <!-- Title with count badge -->
        <div class="flex items-center gap-2.5">
          <h1 class="font-display text-[22px] tracking-wide text-[#111] font-semibold m-0 leading-none">Products Inventory</h1>
          <span class="px-2.5 py-1 bg-brand-cream/60 text-brand-green font-sans text-[11px] font-bold rounded-full select-none">
            {{ dataSource.data.length }} designs
          </span>
        </div>

        <!-- Right Side controls (Search, filter, add button) -->
        <div class="flex lg:flex-nowrap flex-wrap items-center gap-3 w-full md:w-auto">
          <!-- Material Search Bar (Without Floating Label) -->
          <mat-form-field class="w-full sm:w-60 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
            <input matInput type="text" [(ngModel)]="searchQuery" (input)="applyFilter()" placeholder="Search Backpack Model...">
            <span matPrefix class="mr-2 text-gray-400 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </span>
          </mat-form-field>
          
          <!-- Material Category Filter Dropdown (Without Floating Label) -->
          <mat-form-field class="w-full sm:w-44 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
            <mat-select [(ngModel)]="categoryFilter" (selectionChange)="applyFilter()" placeholder="Filter by Category">
              <mat-option value="all">All Categories</mat-option>
              <mat-option value="travel">Travel</mat-option>
              <mat-option value="daily">Daily</mat-option>
              <mat-option value="work">Work</mat-option>
              <mat-option value="sport">Sport</mat-option>
            </mat-select>
          </mat-form-field>
          
          <!-- Material + Add Product Button -->
          <button mat-stroked-button (click)="openAddModal()" class="piccollo-material-btn-stroked whitespace-nowrap">
            <span class="text-base mr-1">+</span> Add Backpack
          </button>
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
          <p class="text-brand-green font-medium text-[13px] tracking-wide">Loading products database...</p>
        </div>

        <!-- Scrollable Material Data Table -->
        <div *ngIf="!loading" class="overflow-x-auto rounded-lg">
          <table mat-table [dataSource]="dataSource" matSort class="w-full piccollo-high-fidelity-table select-none">
            
            <!-- Product Thumbnail & Details Column -->
            <ng-container matColumnDef="product">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="name" class="min-w-[200px] px-4">Backpack Details</th>
              <td mat-cell *matCellDef="let product" class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <!-- Visual product preview image -->
                  <div class="w-11 h-11 rounded-lg bg-brand-cream/50 overflow-hidden border border-brand-border/40 shrink-0 flex items-center justify-center">
                    <img [src]="product.img" class="w-full h-full object-cover rounded-md" alt="Backpack image"
                         (error)="$any($event.target).src = 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=50&h=50&fit=crop'">
                  </div>
                  
                  <div class="flex flex-col max-w-[180px]">
                    <span class="text-[13.5px] font-semibold text-[#111] leading-snug truncate" [title]="product.name">{{ product.name }}</span>
                    <span class="text-[10px] text-[#888] font-mono mt-0.5">
                      REF ID: {{ product.id }}
                    </span>
                  </div>
                </div>
              </td>
            </ng-container>

            <!-- Category Column -->
            <ng-container matColumnDef="category">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="category" class="px-4">Category</th>
              <td mat-cell *matCellDef="let product" class="px-4 py-3 font-sans text-[13px] text-[#555] font-medium">
                {{ product.category }}
              </td>
            </ng-container>

            <!-- Stock Column -->
            <ng-container matColumnDef="stock">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="stock" class="px-4">Stock Status</th>
              <td mat-cell *matCellDef="let product" class="px-4 py-3">
                <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold select-none leading-none border"
                     [ngClass]="{
                       'bg-emerald-50 border-emerald-100 text-emerald-700': product.stock >= 10,
                       'bg-amber-50 border-amber-100 text-amber-700': product.stock > 0 && product.stock < 10,
                       'bg-rose-50 border-rose-100 text-rose-700': product.stock <= 0
                     }">
                  <span class="w-1.5 h-1.5 rounded-full"
                        [ngClass]="{
                          'bg-emerald-500': product.stock >= 10,
                          'bg-amber-500': product.stock > 0 && product.stock < 10,
                          'bg-rose-500': product.stock <= 0
                        }"></span>
                  <span *ngIf="product.stock >= 10">In Stock ({{ product.stock }})</span>
                  <span *ngIf="product.stock > 0 && product.stock < 10">Low Stock ({{ product.stock }})</span>
                  <span *ngIf="product.stock <= 0">Out of Stock (0)</span>
                </div>
              </td>
            </ng-container>

            <!-- Color Swatches Dot Column -->
            <ng-container matColumnDef="swatches">
              <th mat-header-cell *matHeaderCellDef class="px-4">Swatches</th>
              <td mat-cell *matCellDef="let product" class="px-4 py-3">
                <div class="flex gap-1.5 flex-wrap max-w-[120px]">
                  <span *ngFor="let swatch of getSwatchesArray(product.dots)" 
                        class="w-3.5 h-3.5 rounded-full border border-gray-200 shadow-inner inline-block" 
                        [style.background-color]="swatch" [title]="swatch"></span>
                  <span *ngIf="getSwatchesArray(product.dots).length === 0" class="text-[11px] text-gray-400">—</span>
                </div>
              </td>
            </ng-container>

            <!-- Rating & Reviews Column -->
            <ng-container matColumnDef="rating">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="rating" class="px-4">Rating</th>
              <td mat-cell *matCellDef="let product" class="px-4 py-3">
                <div class="flex flex-col leading-tight">
                  <div class="flex items-center gap-1">
                    <span class="text-[13px] text-amber-500 font-bold">★</span>
                    <span class="text-[13px] text-[#111] font-semibold">{{ product.rating }}</span>
                  </div>
                  <span class="text-[10.5px] text-[#888] mt-0.5">{{ product.reviews }} reviews</span>
                </div>
              </td>
            </ng-container>

            <!-- Price & Original MSRP Column -->
            <ng-container matColumnDef="price">
              <th mat-header-cell *matHeaderCellDef mat-sort-header="price" class="px-4">Pricing</th>
              <td mat-cell *matCellDef="let product" class="px-4 py-3">
                <div class="flex flex-col leading-tight">
                  <span class="text-[13.5px] font-bold text-[#1c3829]">\${{ product.price }}</span>
                  <span class="text-[11px] text-[#aaa] line-through">\${{ product.original }}</span>
                </div>
              </td>
            </ng-container>

            <!-- Actions Dot Menu Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="w-16 px-4 text-center">Actions</th>
              <td mat-cell *matCellDef="let product" class="w-16 px-4 py-3 text-center">
                <button mat-icon-button [matMenuTriggerFor]="actionsMenu" class="piccollo-table-action-btn border-0 bg-transparent">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="mx-auto !w-4">
                    <circle cx="12" cy="5" r="1.25" fill="currentColor"/><circle cx="12" cy="12" r="1.25" fill="currentColor"/><circle cx="12" cy="19" r="1.25" fill="currentColor"/>
                  </svg>
                </button>
                <mat-menu #actionsMenu="matMenu" xPosition="before" class="piccollo-profile-mat-menu">
                  <button mat-menu-item (click)="openEditModal(product)">
                    <svg class="inline-block mr-2 text-gray-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                    <span>Edit Specifications</span>
                  </button>
                  <button mat-menu-item [routerLink]="['/product']" [queryParams]="{ id: product.id }">
                    <svg class="inline-block mr-2 text-gray-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    <span>View Customer Page</span>
                  </button>
                  <button mat-menu-item (click)="viewProductRatings(product)">
                    <svg class="inline-block mr-2 text-gray-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    <span>View Product Ratings</span>
                  </button>
                  <hr class="my-1 border-gray-100">
                  <button mat-menu-item (click)="deleteProductItem(product)" class="logout-item">
                    <svg class="inline-block mr-2" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    <span>Delete Product</span>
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
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <h4 class="font-display text-[16px] text-[#555] tracking-wide">No Backpacks Found</h4>
            <p class="font-sans text-[12.5px] text-[#999] mt-0.5">We couldn't find any designs matching: "{{ searchQuery }}".</p>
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
  `]
})
export class AdminProductsComponent implements OnInit, AfterViewInit {
  dataSource = new MatTableDataSource<Product>([]);
  loading = true;
  searchQuery = '';
  categoryFilter = 'all';

  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  displayedColumns: string[] = [
    'product',
    'category',
    'stock',
    'swatches',
    'rating',
    'price',
    'actions'
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private productService: ProductService, 
    private router: Router,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.loadProducts();
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.sortingDataAccessor = (item: Product, property: string) => {
      switch (property) {
        case 'name': return item.name.toLowerCase();
        case 'category': return item.category.toLowerCase();
        case 'rating': return item.rating;
        case 'price': return item.price;
        case 'stock': return item.stock;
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

  loadProducts(): void {
    this.loading = true;
    this.productService.getProducts().subscribe({
      next: (products: Product[]) => {
        this.dataSource.data = products || [];
        
        setTimeout(() => {
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.applyFilter();
        });

        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading products list:', err);
        this.showToast('Could not load products inventory from database. Check server connection.', 'error');
        this.loading = false;
      }
    });
  }

  applyFilter(): void {
    const q = this.searchQuery.toLowerCase().trim();
    const category = this.categoryFilter;

    this.dataSource.filterPredicate = (prod: Product, filter: string): boolean => {
      const matchesSearch = prod.name.toLowerCase().includes(q) || prod.id.toString() === q;
      const matchesCategory = category === 'all' || prod.category.toLowerCase() === category.toLowerCase();
      return matchesSearch && matchesCategory;
    };

    this.dataSource.filter = `${q}_${category}`;

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  getSwatchesArray(dots: any): string[] {
    if (Array.isArray(dots)) return dots;
    if (typeof dots === 'string') return dots.split(',').map(s => s.trim()).filter(Boolean);
    return [];
  }

  // Delete product action
  deleteProductItem(product: Product): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: {
        title: 'Delete Backpack',
        message: `Are you sure you want to permanently delete the backpack design "${product.name}"? This action is irreversible.`,
        confirmText: 'Delete Design',
        cancelText: 'Cancel',
        actionType: 'delete'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.productService.deleteProduct(product.id).subscribe({
          next: (res) => {
            this.showToast(`Product "${product.name}" deleted successfully.`);
            this.loadProducts(); // Refresh list
          },
          error: (err) => {
            console.error('Failed to delete product:', err);
            this.showToast(err.error?.error || 'Failed to delete the product from catalog.', 'error');
          }
        });
      }
    });
  }

  // Navigate to Standalone Product Creation Workbook
  openAddModal(): void {
    this.router.navigate(['/admin/products/new']);
  }

  // Navigate to Standalone Product Editing Workbook
  openEditModal(product: Product): void {
    this.router.navigate(['/admin/products/edit', product.id]);
  }

  // Navigate to Dedicated Ratings Management Worksheet
  viewProductRatings(product: Product): void {
    this.router.navigate(['/admin/products', product.id, 'ratings']);
  }
}
