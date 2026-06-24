import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { ProductService, Product, Review } from '../../../shared/services/product.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-admin-product-ratings',
  standalone: true,
  imports: [CommonModule, RouterLink, MatTableModule, MatButtonModule, MatDialogModule],
  template: `
    <div class="space-y-6 animate-[fadeIn_0.35s_ease-out] max-w-full overflow-hidden font-sans">
      
      <!-- Top Actions Breadcrumb Bar -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-brand-border/40 shadow-[0_2px_8px_rgba(0,0,0,0.01)] shrink-0">
        <div class="flex items-center gap-3">
          <button mat-icon-button routerLink="/admin/products" 
                  class="!rounded-lg hover:!bg-brand-cream/60 !text-[#777] hover:!text-[#111] transition-colors !border !border-brand-border/30 !bg-white cursor-pointer" 
                  title="Back to Catalog Inventory">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="mx-auto">
              <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
            </svg>
          </button>
          
          <div class="flex flex-col">
            <h1 class="font-display text-[20px] md:text-[22px] tracking-wide text-[#111] font-semibold m-0 leading-none">
              Ratings & Reviews Moderation
            </h1>
            <span class="text-[11.5px] text-[#777] mt-1.5">
              Monitor, audit, and moderate customer reviews submitted for this specific backpack model.
            </span>
          </div>
        </div>
      </div>

      <!-- Action outcome feedback toast -->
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

      <!-- Loading State -->
      <div *ngIf="loading" class="flex flex-col items-center justify-center py-24 space-y-4 animate-pulse bg-white rounded-xl border border-brand-border/40">
        <div class="w-10 h-10 border-4 border-brand-green/30 border-t-brand-green rounded-full animate-spin"></div>
        <p class="text-brand-green font-medium text-[13px] tracking-wide">Loading product reviews...</p>
      </div>

      <!-- Main Contents Dashboard -->
      <div *ngIf="!loading && product" class="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        <!-- Left Side Product Details Card -->
        <div class="bg-white p-5 rounded-xl border border-brand-border/40 shadow-[0_2px_12px_rgba(0,0,0,0.015)] flex flex-col gap-4 select-none shrink-0">
          <div class="w-full h-48 rounded-lg bg-brand-cream/50 overflow-hidden border border-brand-border/40 flex items-center justify-center">
            <img [src]="product.img" class="w-full h-full object-cover rounded-md" alt="Backpack image"
                 (error)="$any($event.target).src = 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300&h=300&fit=crop'">
          </div>
          
          <div class="flex flex-col">
            <span class="text-[10px] font-bold text-brand-green/70 uppercase tracking-widest leading-none mb-1">Catalog Backpack</span>
            <h2 class="text-[17px] font-bold text-[#111] leading-snug">{{ product.name }}</h2>
            <span class="text-[11px] text-[#888] font-mono mt-1">REF ID: {{ product.id }}</span>
          </div>

          <hr class="border-gray-100 my-1">

          <div class="flex items-center justify-between">
            <span class="text-[12.5px] text-[#555] font-medium">Average Rating</span>
            <div class="flex items-center gap-1">
              <span class="text-[14px] text-amber-500 font-bold">★</span>
              <span class="text-[13.5px] text-[#111] font-bold">{{ product.rating }}</span>
              <span class="text-[12px] text-[#777]">/5</span>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <span class="text-[12.5px] text-[#555] font-medium">Total Reviews</span>
            <span class="px-2.5 py-0.5 bg-brand-cream/60 text-brand-green font-sans text-[11px] font-bold rounded-full">
              {{ reviewsList.length }} verified
            </span>
          </div>
        </div>

        <!-- Right Side Reviews Table Ledger -->
        <div class="lg:col-span-3 bg-white rounded-xl border border-brand-border/40 shadow-[0_4px_24px_rgba(0,0,0,0.02)] overflow-hidden">
          
          <div class="overflow-x-auto">
            <table mat-table [dataSource]="reviewsList" class="w-full piccollo-high-fidelity-table select-none">
              
              <!-- Reviewer Info -->
              <ng-container matColumnDef="reviewer">
                <th mat-header-cell *matHeaderCellDef class="min-w-[180px] px-4">Reviewer</th>
                <td mat-cell *matCellDef="let rev" class="px-4 py-3">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-brand-green/10 text-brand-green flex items-center justify-center text-[11.5px] font-bold shrink-0">
                      {{ getInitials(rev.user?.name) }}
                    </div>
                    <div class="flex flex-col">
                      <span class="text-[13px] font-semibold text-[#111] leading-snug">{{ rev.user?.name || 'Anonymous' }}</span>
                      <span class="text-[11px] text-[#777] mt-0.5 truncate max-w-[150px]" [title]="rev.user?.email">{{ rev.user?.email || 'No email registered' }}</span>
                    </div>
                  </div>
                </td>
              </ng-container>

              <!-- Rating Score Stars -->
              <ng-container matColumnDef="rating">
                <th mat-header-cell *matHeaderCellDef class="px-4 w-28">Score</th>
                <td mat-cell *matCellDef="let rev" class="px-4 py-3">
                  <div class="flex items-center gap-0.5">
                    <span *ngFor="let star of starRange" class="text-[13px]" 
                          [style.color]="star <= rev.rating ? '#d4a853' : '#e0dbd4'">★</span>
                  </div>
                </td>
              </ng-container>

              <!-- Feedback Comment -->
              <ng-container matColumnDef="comment">
                <th mat-header-cell *matHeaderCellDef class="px-4">Written Feedback</th>
                <td mat-cell *matCellDef="let rev" class="px-4 py-3">
                  <p class="text-[12.5px] text-[#555] leading-relaxed italic pr-4 max-w-[320px] whitespace-normal break-words">
                    "{{ rev.comment }}"
                  </p>
                </td>
              </ng-container>

              <!-- Published Date -->
              <ng-container matColumnDef="date">
                <th mat-header-cell *matHeaderCellDef class="px-4 w-28">Date</th>
                <td mat-cell *matCellDef="let rev" class="px-4 py-3 text-[12.5px] text-[#888]">
                  {{ formatDate(rev.createdAt) }}
                </td>
              </ng-container>

              <!-- Moderation Actions -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef class="w-20 px-4 text-center">Moderation</th>
                <td mat-cell *matCellDef="let rev" class="w-20 px-4 py-3 text-center">
                  <button (click)="deleteReviewItem(rev)" 
                          class="p-1.5 rounded-lg border border-red-100 hover:bg-red-50 text-red-600 hover:text-red-700 bg-transparent transition-colors cursor-pointer flex items-center justify-center mx-auto"
                          title="Delete inappropriate review">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                  </button>
                </td>
              </ng-container>

              <!-- Headers and Row configs -->
              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="hover:bg-brand-cream/5 transition-colors border-b border-[#eaeaea]"></tr>
            </table>

            <!-- Empty Reviews state -->
            <div *ngIf="reviewsList.length === 0" class="py-16 text-center bg-white">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ccc" stroke-width="2" stroke-linecap="round" class="mx-auto mb-3">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                <line x1="1" y1="1" x2="23" y2="23" stroke="red" stroke-width="2.5"/>
              </svg>
              <h4 class="font-display text-[16px] text-[#555] tracking-wide">No Reviews Found</h4>
              <p class="font-sans text-[12.5px] text-[#999] mt-0.5">This product design has not received any customer ratings yet.</p>
            </div>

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
  `]
})
export class AdminProductRatingsComponent implements OnInit {
  productId: number | null = null;
  product: Product | null = null;
  reviewsList: Review[] = [];
  loading = true;
  starRange = [1, 2, 3, 4, 5];

  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  displayedColumns = ['reviewer', 'rating', 'comment', 'date', 'actions'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const idStr = params.get('productId');
      if (idStr) {
        const id = parseInt(idStr);
        if (!isNaN(id)) {
          this.productId = id;
          this.loadData(id);
        }
      } else {
        this.router.navigate(['/admin/products']);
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

  loadData(productId: number): void {
    this.loading = true;
    
    // Load Product specifications
    this.productService.getProductById(productId).subscribe({
      next: (product: Product) => {
        this.product = product;
        
        // Load reviews list
        this.productService.getProductReviews(productId).subscribe({
          next: (reviews: Review[]) => {
            this.reviewsList = reviews || [];
            this.loading = false;
          },
          error: (err) => {
            console.error('Failed to load reviews:', err);
            this.showToast('Could not fetch product reviews from database.', 'error');
            this.loading = false;
          }
        });
      },
      error: (err) => {
        console.error('Failed to load product:', err);
        this.showToast('Could not fetch detailed product info from database.', 'error');
        this.router.navigate(['/admin/products']);
        this.loading = false;
      }
    });
  }

  deleteReviewItem(review: Review): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: {
        title: 'Delete Customer Review',
        message: `Are you sure you want to permanently delete this review submitted by "${review.user?.name || 'Anonymous'}"? This action will automatically recalculate the product average rating.`,
        confirmText: 'Delete Review',
        cancelText: 'Cancel',
        actionType: 'delete'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.productService.deleteReview(review.id).subscribe({
          next: (res) => {
            this.showToast('Customer review deleted and rating averages updated successfully.');
            if (this.productId !== null) {
              this.loadData(this.productId);
            }
          },
          error: (err) => {
            console.error('Failed to delete review:', err);
            this.showToast(err.error?.error || 'Failed to remove the review from database.', 'error');
          }
        });
      }
    });
  }

  getInitials(name?: string): string {
    if (!name) return 'A';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 0) return 'A';
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
      return date.toLocaleDateString('en-GB', options); // e.g. "22 May 2026"
    } catch (e) {
      return dateStr;
    }
  }
}
