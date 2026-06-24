import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { ProductService } from '../../../shared/services/product.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog.component';

interface Subcategory {
  id: number;
  name: string;
  categoryId: number;
}

interface Category {
  id: number;
  name: string;
  img?: string;
  subcategories: Subcategory[];
}

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDialogModule
  ],
  template: `
    <div class="space-y-6 animate-[fadeIn_0.35s_ease-out] max-w-full overflow-hidden font-sans">
      
      <!-- Top Action Hub Header -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-brand-border/40 shadow-[0_2px_8px_rgba(0,0,0,0.01)] shrink-0">
        <div class="flex flex-col">
          <h1 class="font-display text-[22px] tracking-wide text-[#111] font-semibold m-0 leading-none">Catalog Taxonomy</h1>
          <span class="text-[11.5px] text-[#777] mt-1.5">Manage dynamic product categories and subcategories indexing for e-commerce catalog additions.</span>
        </div>
        <div class="shrink-0 flex items-center gap-2">
          <span class="px-2.5 py-1 bg-brand-cream/60 text-brand-green font-sans text-[11px] font-bold rounded-full select-none">
            {{ categories.length }} Categories
          </span>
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

      <div *ngIf="loading" class="flex flex-col items-center justify-center py-24 space-y-4 animate-pulse bg-white rounded-xl border border-brand-border/40">
        <div class="w-10 h-10 border-4 border-brand-green/30 border-t-brand-green rounded-full animate-spin"></div>
        <p class="text-brand-green font-medium text-[13px] tracking-wide">Loading product taxonomy...</p>
      </div>

      <!-- Main Columns Grid Layout -->
      <div *ngIf="!loading" class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        
        <!-- Left Side: Categories Directory -->
        <div class="bg-white p-5 rounded-xl border border-brand-border/40 shadow-[0_2px_12px_rgba(0,0,0,0.015)] space-y-4">
          <div class="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 class="text-[13px] font-bold text-brand-green uppercase tracking-wider m-0 leading-none">1. Primary Categories</h3>
            <span class="text-[11px] font-semibold text-[#888]">Click to select parent</span>
          </div>

          <!-- Add category bar -->
          <div class="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center w-full">
            <mat-form-field class="flex-1 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
              <input matInput [(ngModel)]="newCategoryName" placeholder="Category Name (e.g. Bottles)" (keyup.enter)="addCategory()">
            </mat-form-field>
            <mat-form-field class="flex-1 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
              <input matInput [(ngModel)]="newCategoryImage" placeholder="Image URL (optional)" (keyup.enter)="addCategory()">
            </mat-form-field>
            <button mat-flat-button color="primary" (click)="addCategory()" class="!h-[40px] !rounded-lg !font-semibold shrink-0">
              + Add
            </button>
          </div>

          <!-- Categories List -->
          <div class="space-y-2 max-h-[400px] overflow-y-auto pr-1">
            <div *ngFor="let cat of categories" 
                 (click)="selectCategory(cat)"
                 [ngClass]="selectedCategory?.id === cat.id ? 'bg-brand-cream/45 border-brand-green/40 shadow-sm' : 'hover:bg-gray-50 border-gray-100'"
                 class="flex items-center justify-between p-3.5 border rounded-lg transition-all cursor-pointer select-none gap-3">
              
              <!-- Thumbnail -->
              <div class="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center">
                <img *ngIf="cat.img" [src]="cat.img" class="w-full h-full object-cover" alt="{{ cat.name }}">
                <svg *ngIf="!cat.img" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              </div>

              <!-- Category details -->
              <div class="flex flex-col gap-1 flex-1 min-w-0 pr-3">
                <!-- Inline edit container -->
                <div *ngIf="editingCategoryId === cat.id; else catView" class="flex flex-col gap-2 w-full" (click)="$event.stopPropagation()">
                  <div class="flex items-center gap-2 w-full">
                    <input [(ngModel)]="editingCategoryName" 
                           (keyup.enter)="saveCategoryName(cat)"
                           (keyup.esc)="cancelCategoryEdit()"
                           class="border border-brand-green rounded px-2 py-1 text-[13px] font-sans font-semibold focus:outline-none flex-1"
                           type="text" 
                           placeholder="Category Name"
                           autofocus>
                  </div>
                  <div class="flex items-center gap-2 w-full">
                    <input [(ngModel)]="editingCategoryImage" 
                           (keyup.enter)="saveCategoryName(cat)"
                           (keyup.esc)="cancelCategoryEdit()"
                           class="border border-gray-300 rounded px-2 py-1 text-[12px] font-sans focus:outline-none flex-1"
                           type="text" 
                           placeholder="Image URL (optional)">
                    <button (click)="saveCategoryName(cat)" class="px-2.5 py-1 bg-brand-green text-white rounded text-[11px] font-semibold cursor-pointer border-0 shrink-0">Save</button>
                    <button (click)="cancelCategoryEdit()" class="px-2.5 py-1 bg-gray-200 text-gray-700 rounded text-[11px] font-medium cursor-pointer border-0 shrink-0">Cancel</button>
                  </div>
                </div>
                
                <ng-template #catView>
                  <span class="text-[13.5px] font-bold text-[#111] truncate">{{ cat.name }}</span>
                </ng-template>
                <span class="text-[10.5px] text-[#888] font-medium mt-0.5">{{ cat.subcategories.length }} subcategories linked</span>
              </div>

              <!-- Item actions -->
              <div class="flex items-center gap-1.5 shrink-0" (click)="$event.stopPropagation()">
                <button (click)="startCategoryEdit(cat)" class="p-1.5 rounded-lg text-gray-500 hover:text-[#111] hover:bg-gray-100 border-0 bg-transparent cursor-pointer flex items-center justify-center" title="Rename Category">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button (click)="deleteCategory(cat)" class="p-1.5 rounded-lg text-rose-600 hover:text-rose-800 hover:bg-rose-50 border-0 bg-transparent cursor-pointer flex items-center justify-center" title="Delete Category">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#bbb" stroke-width="2.5" class="ml-1 opacity-70"><polyline points="9 18 15 12 9 6"/></svg>
              </div>

            </div>

            <!-- Empty Directory state -->
            <div *ngIf="categories.length === 0" class="py-12 text-center bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#bbb" stroke-width="2" class="mx-auto mb-2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
              <h4 class="font-display text-[14px] text-[#666] tracking-wide m-0">No primary categories</h4>
              <p class="text-[11.5px] text-[#999] mt-0.5">Define your first catalog indexing tag to begin sorting inventories.</p>
            </div>
          </div>
        </div>

        <!-- Right Side: Subcategories Index -->
        <div class="bg-white p-5 rounded-xl border border-brand-border/40 shadow-[0_2px_12px_rgba(0,0,0,0.015)] space-y-4 min-h-[350px]">
          
          <!-- Unselected active state placeholder -->
          <div *ngIf="!selectedCategory" class="flex flex-col items-center justify-center py-20 text-center select-none h-full bg-brand-cream/10 border border-dashed border-brand-border/60 rounded-xl">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#c4beae" stroke-width="2" class="mb-3"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
            <h4 class="font-display text-[15px] text-[#777] tracking-wide m-0">Select a Parent Category</h4>
            <p class="text-[11.5px] text-[#999] mt-1 max-w-[280px] leading-relaxed">Choose one of the primary taxonomy brackets on the left to organize its specific sub-indexes.</p>
          </div>

          <div *ngIf="selectedCategory" class="space-y-4 animate-[fadeIn_0.2s_ease-out]">
            <div class="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 class="text-[13px] font-bold text-brand-green uppercase tracking-wider m-0 leading-none">2. Subcategories: {{ selectedCategory.name }}</h3>
                <p class="text-[11px] text-[#888] mt-1 m-0">Assign detailed secondary labels under the "{{ selectedCategory.name }}" division.</p>
              </div>
              <span class="px-2 py-0.5 bg-brand-green/10 text-brand-green rounded text-[10px] font-bold select-none leading-none">Parent ID: {{ selectedCategory.id }}</span>
            </div>

            <!-- Add subcategory bar -->
            <div class="flex gap-2.5 items-center">
              <mat-form-field class="flex-1 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="newSubcategoryName" placeholder="e.g. Insulated, Suitcases" (keyup.enter)="addSubcategory()">
              </mat-form-field>
              <button mat-flat-button color="primary" (click)="addSubcategory()" class="!h-[40px] !rounded-lg !font-semibold">
                + Add Sub
              </button>
            </div>

            <!-- Subcategory list -->
            <div class="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              <div *ngFor="let sub of selectedCategory.subcategories" 
                   class="flex items-center justify-between p-3 border border-gray-100 hover:border-brand-border/40 hover:bg-brand-cream/10 rounded-lg transition-all select-none">
                
                <div class="flex-1 min-w-0 pr-3 flex flex-col">
                  <!-- Inline edit container -->
                  <div *ngIf="editingSubcategoryId === sub.id; else subView" class="flex items-center gap-2">
                    <input [(ngModel)]="editingSubcategoryName" 
                           (keyup.enter)="saveSubcategoryName(sub)"
                           (keyup.esc)="cancelSubcategoryEdit()"
                           class="border border-brand-green rounded px-2 py-1 text-[13px] font-sans font-semibold focus:outline-none w-full max-w-[200px]"
                           type="text" 
                           autofocus>
                    <button (click)="saveSubcategoryName(sub)" class="px-2.5 py-1 bg-brand-green text-white rounded text-[11px] font-semibold cursor-pointer border-0">Save</button>
                    <button (click)="cancelSubcategoryEdit()" class="px-2.5 py-1 bg-gray-200 text-gray-700 rounded text-[11px] font-medium cursor-pointer border-0">Cancel</button>
                  </div>

                  <ng-template #subView>
                    <span class="text-[13px] font-semibold text-[#444] truncate">{{ sub.name }}</span>
                  </ng-template>
                  <span class="text-[9.5px] text-[#999] mt-0.5">Sub ID: {{ sub.id }}</span>
                </div>

                <!-- Sub Actions -->
                <div class="flex items-center gap-1 shrink-0">
                  <button (click)="startSubcategoryEdit(sub)" class="p-1.5 rounded-lg text-gray-500 hover:text-[#111] hover:bg-gray-100 border-0 bg-transparent cursor-pointer flex items-center justify-center" title="Rename Subcategory">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button (click)="deleteSubcategory(sub)" class="p-1.5 rounded-lg text-rose-600 hover:text-rose-800 hover:bg-rose-50 border-0 bg-transparent cursor-pointer flex items-center justify-center" title="Delete Subcategory">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                </div>

              </div>

              <!-- Empty subcategories list state -->
              <div *ngIf="selectedCategory.subcategories.length === 0" class="py-12 text-center bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ccc" stroke-width="2.5" class="mx-auto mb-2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
                <h4 class="font-display text-[13px] text-[#666] tracking-wide m-0">No subcategories defined</h4>
                <p class="text-[11.5px] text-[#999] mt-0.5">Add secondary taxonomy classes for "{{ selectedCategory.name }}" products.</p>
              </div>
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
export class AdminCategoriesComponent implements OnInit {
  categories: Category[] = [];
  selectedCategory: Category | null = null;
  loading = true;

  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  // Creation variables
  newCategoryName = '';
  newCategoryImage = '';
  newSubcategoryName = '';

  // Inline edit state Category
  editingCategoryId: number | null = null;
  editingCategoryName = '';
  editingCategoryImage = '';

  // Inline edit state Subcategory
  editingSubcategoryId: number | null = null;
  editingSubcategoryName = '';

  constructor(private productService: ProductService, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.loadTaxonomy();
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

  loadTaxonomy(keepSelection = false): void {
    if (!keepSelection) {
      this.loading = true;
    }
    this.productService.getCategories().subscribe({
      next: (res: any[]) => {
        this.categories = res || [];
        if (keepSelection && this.selectedCategory) {
          const updatedSelected = this.categories.find(c => c.id === this.selectedCategory!.id);
          this.selectedCategory = updatedSelected || null;
        } else if (this.categories.length > 0) {
          // Default select first category
          this.selectedCategory = this.categories[0];
        } else {
          this.selectedCategory = null;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load taxonomy:', err);
        this.showToast('Could not fetch categories index from server.', 'error');
        this.loading = false;
      }
    });
  }

  selectCategory(cat: Category): void {
    this.selectedCategory = cat;
    this.cancelCategoryEdit();
    this.cancelSubcategoryEdit();
  }

  // 1. Primary Categories Operations
  addCategory(): void {
    const name = this.newCategoryName.trim();
    if (!name) {
      this.showToast('Please specify a category name.', 'error');
      return;
    }
    const img = this.newCategoryImage.trim();

    this.productService.createCategory(name, img || undefined).subscribe({
      next: (res) => {
        this.showToast(`Category "${name}" created successfully.`);
        this.newCategoryName = '';
        this.newCategoryImage = '';
        this.loadTaxonomy(true);
      },
      error: (err) => {
        console.error('Failed to create category:', err);
        this.showToast(err.error?.error || 'Failed to create category on backend.', 'error');
      }
    });
  }

  startCategoryEdit(cat: Category): void {
    this.editingCategoryId = cat.id;
    this.editingCategoryName = cat.name;
    this.editingCategoryImage = cat.img || '';
    this.cancelSubcategoryEdit();
  }

  cancelCategoryEdit(): void {
    this.editingCategoryId = null;
    this.editingCategoryName = '';
    this.editingCategoryImage = '';
  }

  saveCategoryName(cat: Category): void {
    const name = this.editingCategoryName.trim();
    if (!name) {
      this.showToast('Category name cannot be empty.', 'error');
      return;
    }
    const img = this.editingCategoryImage.trim();

    this.productService.updateCategory(cat.id, name, img || undefined).subscribe({
      next: (res) => {
        this.showToast(`Category "${name}" updated successfully.`);
        this.cancelCategoryEdit();
        this.loadTaxonomy(true);
      },
      error: (err) => {
        console.error('Failed to update category:', err);
        this.showToast(err.error?.error || 'Failed to update category.', 'error');
      }
    });
  }

  deleteCategory(cat: Category): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: {
        title: 'Delete Category',
        message: `Are you sure you want to permanently delete the category "${cat.name}"? This will delete all associated subcategories and un-link any products associated with it.`,
        confirmText: 'Delete Category',
        cancelText: 'Cancel',
        actionType: 'delete'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.productService.deleteCategory(cat.id).subscribe({
          next: () => {
            this.showToast(`Category "${cat.name}" has been deleted.`);
            if (this.selectedCategory?.id === cat.id) {
              this.selectedCategory = null;
            }
            this.loadTaxonomy();
          },
          error: (err) => {
            console.error('Failed to delete category:', err);
            this.showToast(err.error?.error || 'Failed to delete category from backend.', 'error');
          }
        });
      }
    });
  }

  // 2. Subcategories Operations
  addSubcategory(): void {
    if (!this.selectedCategory) return;
    const name = this.newSubcategoryName.trim();
    if (!name) {
      this.showToast('Please specify a subcategory name.', 'error');
      return;
    }

    this.productService.createSubcategory(name, this.selectedCategory.id).subscribe({
      next: (res) => {
        this.showToast(`Subcategory "${name}" added to category.`);
        this.newSubcategoryName = '';
        this.loadTaxonomy(true);
      },
      error: (err) => {
        console.error('Failed to create subcategory:', err);
        this.showToast(err.error?.error || 'Failed to create subcategory.', 'error');
      }
    });
  }

  startSubcategoryEdit(sub: Subcategory): void {
    this.editingSubcategoryId = sub.id;
    this.editingSubcategoryName = sub.name;
    this.cancelCategoryEdit();
  }

  cancelSubcategoryEdit(): void {
    this.editingSubcategoryId = null;
    this.editingSubcategoryName = '';
  }

  saveSubcategoryName(sub: Subcategory): void {
    const name = this.editingSubcategoryName.trim();
    if (!name) {
      this.showToast('Subcategory name cannot be empty.', 'error');
      return;
    }

    this.productService.updateSubcategory(sub.id, name).subscribe({
      next: (res) => {
        this.showToast(`Subcategory name changed to "${name}".`);
        this.cancelSubcategoryEdit();
        this.loadTaxonomy(true);
      },
      error: (err) => {
        console.error('Failed to rename subcategory:', err);
        this.showToast(err.error?.error || 'Failed to update subcategory.', 'error');
      }
    });
  }

  deleteSubcategory(sub: Subcategory): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: {
        title: 'Delete Subcategory',
        message: `Are you sure you want to permanently delete the subcategory "${sub.name}"? This will un-link it from any associated products.`,
        confirmText: 'Delete Subcategory',
        cancelText: 'Cancel',
        actionType: 'delete'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.productService.deleteSubcategory(sub.id).subscribe({
          next: () => {
            this.showToast(`Subcategory "${sub.name}" has been deleted.`);
            this.loadTaxonomy(true);
          },
          error: (err) => {
            console.error('Failed to delete subcategory:', err);
            this.showToast(err.error?.error || 'Failed to delete subcategory.', 'error');
          }
        });
      }
    });
  }
}
