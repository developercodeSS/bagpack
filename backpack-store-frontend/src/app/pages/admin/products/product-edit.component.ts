import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatStepperModule } from '@angular/material/stepper';
import { ProductService, Product } from '../../../shared/services/product.service';

@Component({
  selector: 'app-admin-product-edit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatStepperModule
  ],
  template: `
    <div class="space-y-6 animate-[fadeIn_0.3s_ease-out] max-w-full overflow-hidden font-sans">
      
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
              {{ mode === 'create' ? 'Publish New Design' : 'Edit Catalog Product' }}
            </h1>
            <span class="text-[11.5px] text-[#777] mt-1.5">
              {{ mode === 'create' ? 'Fill out all specifications to register a new premium custom backpack design.' : 'Modify catalog records and configurations for this product registry.' }}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-2.5 w-full sm:w-auto">
          <button mat-flat-button color="primary" (click)="submitForm()" [disabled]="formSubmitting"
                  class="flex-1 sm:flex-initial !font-semibold !rounded-lg !h-[40px] !text-[13px] tracking-wide shadow-sm disabled:opacity-50">
            <span *ngIf="formSubmitting" class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block align-middle mr-1"></span>
            {{ mode === 'create' ? 'Publish Backpack' : 'Save Details' }}
          </button>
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
        <p class="text-brand-green font-medium text-[13px] tracking-wide">Loading backpack specifications...</p>
      </div>

      <!-- Main Form Ledger with Material Stepper -->
      <div *ngIf="!loading" class="bg-white rounded-xl border border-brand-border/40 shadow-[0_2px_12px_rgba(0,0,0,0.015)] overflow-hidden">
        <mat-stepper #stepper class="custom-stepper font-sans">
          
          <!-- Step 1: Core Information -->
          <mat-step>
            <ng-template matStepLabel>Core Info</ng-template>
            <div class="p-6 space-y-6 animate-[fadeIn_0.2s_ease-out]">
              <div class="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 class="text-[14px] font-bold text-brand-green uppercase tracking-wider m-0 leading-none">Core Product details</h3>
                  <p class="text-[11.5px] text-[#777] mt-1.5 m-0">Provide critical identifiers, catalog indexing, and pricing information.</p>
                </div>
                <span class="text-[11px] font-semibold text-brand-green/60 bg-brand-cream/50 px-2.5 py-1 rounded-full">Step 1 of 4</span>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <!-- Name -->
                <div class="flex flex-col gap-1.5 md:col-span-2">
                  <label class="text-[12px] font-semibold text-gray-700">Product Name <span class="text-red-500">*</span></label>
                  <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                    <input matInput [(ngModel)]="productForm.name" placeholder="e.g. Expandable Travel Pack 35L" required>
                  </mat-form-field>
                </div>

                <!-- Category -->
                <div class="flex flex-col gap-1.5">
                  <label class="text-[12px] font-semibold text-gray-700">Catalog Category <span class="text-red-500">*</span></label>
                  <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                    <mat-select [(ngModel)]="productForm.category" (selectionChange)="onCategoryChange()" required placeholder="Select Category">
                      <mat-option *ngFor="let cat of categoriesList" [value]="cat.name">{{ cat.name }}</mat-option>
                    </mat-select>
                  </mat-form-field>
                </div>

                <!-- Subcategory -->
                <div class="flex flex-col gap-1.5">
                  <label class="text-[12px] font-semibold text-gray-700">Catalog Subcategory</label>
                  <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                    <mat-select [(ngModel)]="productForm.subcategory" placeholder="Select Subcategory (Optional)">
                      <mat-option [value]="''">-- None --</mat-option>
                      <mat-option *ngFor="let sub of filteredSubcategories" [value]="sub.name">{{ sub.name }}</mat-option>
                    </mat-select>
                  </mat-form-field>
                </div>

                <!-- Color -->
                <div class="flex flex-col gap-1.5">
                  <label class="text-[12px] font-semibold text-gray-700">Primary Color Filter <span class="text-red-500">*</span></label>
                  <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                    <mat-select [(ngModel)]="productForm.color" required placeholder="Select Color">
                      <mat-option value="tan">Tan / Beige</mat-option>
                      <mat-option value="blue">Blue / Navy</mat-option>
                      <mat-option value="green">Green / Olive</mat-option>
                      <mat-option value="black">Black / Charcoal</mat-option>
                      <mat-option value="red">Red / Maroon</mat-option>
                    </mat-select>
                  </mat-form-field>
                </div>

                <!-- Price -->
                <div class="flex flex-col gap-1.5">
                  <label class="text-[12px] font-semibold text-gray-700">Catalog Price ($ USD) <span class="text-red-500">*</span></label>
                  <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                    <input matInput type="number" [(ngModel)]="productForm.price" placeholder="150" min="0" required>
                  </mat-form-field>
                </div>

                <!-- Original Price -->
                <div class="flex flex-col gap-1.5">
                  <label class="text-[12px] font-semibold text-gray-700">Original Price / MSRP ($ USD) <span class="text-red-500">*</span></label>
                  <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                    <input matInput type="number" [(ngModel)]="productForm.original" placeholder="185" min="0" required>
                  </mat-form-field>
                </div>

                <!-- Cover Image URL -->
                <div class="flex flex-col gap-1.5 md:col-span-2">
                  <label class="text-[12px] font-semibold text-gray-700">Catalog Cover Image URL <span class="text-red-500">*</span></label>
                  <mat-form-field class="w-full piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                    <input matInput [(ngModel)]="productForm.img" placeholder="https://images.unsplash.com/photo-..." required>
                  </mat-form-field>
                  
                  <div *ngIf="productForm.img" class="mt-2 p-1.5 border border-brand-border/40 rounded-xl bg-brand-cream/10 max-w-sm flex items-center justify-center shadow-sm select-none">
                    <img [src]="productForm.img" class="h-40 object-contain rounded-lg max-w-full" alt="Cover preview"
                         (error)="$any($event.target).src = 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200&h=200&fit=crop'">
                  </div>
                </div>
              </div>

              <!-- Action Row -->
              <div class="flex justify-end pt-4 border-t border-gray-100">
                <button mat-flat-button color="primary" matStepperNext
                        class="!font-semibold !rounded-lg !h-[40px] !px-6 !text-[13px] tracking-wide shadow-sm">
                  Continue to Media
                </button>
              </div>
            </div>
          </mat-step>

          <!-- Step 2: Media & Swatches -->
          <mat-step>
            <ng-template matStepLabel>Media & Swatches</ng-template>
            <div class="p-6 space-y-6 animate-[fadeIn_0.2s_ease-out]">
              <div class="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 class="text-[14px] font-bold text-brand-green uppercase tracking-wider m-0 leading-none">Media & Color Swatches</h3>
                  <p class="text-[11.5px] text-[#777] mt-1.5 m-0">Add color variants and catalog images to enrich the customer details view.</p>
                </div>
                <span class="text-[11px] font-semibold text-brand-green/60 bg-brand-cream/50 px-2.5 py-1 rounded-full">Step 2 of 4</span>
              </div>
              
              <!-- Swatches Selection -->
              <div class="space-y-3.5">
                <h4 class="text-[12px] font-bold text-brand-green uppercase tracking-wider m-0 leading-none">Available Color Swatches</h4>
                <span class="text-[12.5px] text-[#666] block">Specify hex codes for color picker swatches available inside customer purchase pages.</span>
                
                <div class="flex gap-3 items-center">
                  <mat-form-field class="w-60 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                    <input matInput [(ngModel)]="newSwatchHex" placeholder="e.g. #d4a853 or olive" (keyup.enter)="addSwatch()">
                  </mat-form-field>
                  <button mat-stroked-button (click)="addSwatch()" class="piccollo-material-btn-stroked">
                    + Add Swatch
                  </button>
                </div>

                <div class="flex flex-wrap gap-2.5 pt-2 select-none">
                  <div *ngFor="let hex of productForm.dots; let i = index" 
                       class="inline-flex items-center gap-2 pl-2 pr-3 py-1.5 bg-brand-cream/50 hover:bg-brand-cream border border-brand-border/60 rounded-full text-[12.5px] font-medium transition-all shadow-sm">
                    <span class="w-4 h-4 rounded-full border border-gray-300 shadow-inner flex-shrink-0" [style.background-color]="hex"></span>
                    <span>{{ hex }}</span>
                    <button (click)="removeSwatch(i)" class="p-0.5 rounded-full hover:bg-gray-200 border-0 bg-transparent text-[#c0392b] hover:text-[#721c24] cursor-pointer flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </div>
                  <div *ngIf="productForm.dots.length === 0" class="text-[12px] text-amber-600 font-medium">
                    ⚠️ No swatches defined. Please add at least one color swatch.
                  </div>
                </div>
              </div>

              <!-- Gallery Images selection -->
              <div class="space-y-3.5 border-t border-gray-100 pt-5">
                <h4 class="text-[12px] font-bold text-brand-green uppercase tracking-wider m-0 leading-none">Photo Gallery</h4>
                <span class="text-[12.5px] text-[#666] block">Link high-resolution gallery images to populate the details pages sliders.</span>

                <div class="flex gap-3 items-center">
                  <mat-form-field class="flex-1 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                    <input matInput [(ngModel)]="newGalleryUrl" placeholder="https://images.unsplash.com/photo-..." (keyup.enter)="addGalleryImage()">
                  </mat-form-field>
                  <button mat-stroked-button (click)="addGalleryImage()" class="piccollo-material-btn-stroked">
                    + Add Image
                  </button>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 select-none">
                  <div *ngFor="let url of productForm.images; let i = index" 
                       class="relative group rounded-xl border border-brand-border/60 bg-brand-cream/20 p-1.5 flex flex-col items-center shadow-sm">
                    <img [src]="url" class="h-24 w-full object-cover rounded-lg" alt="Gallery thumbnail"
                         (error)="$any($event.target).src = 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=150&h=150&fit=crop'">
                    <button (click)="removeGalleryImage(i)" 
                            class="absolute -top-1.5 -right-1.5 w-6 h-6 bg-[#c0392b] text-white rounded-full flex items-center justify-center shadow-md border-0 cursor-pointer hover:bg-[#721c24] transition-colors">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </div>
                </div>
                <div *ngIf="productForm.images.length === 0" class="text-[11px] text-[#888]">
                  Tip: Standard fallback will automatically populate the cover card image.
                </div>
              </div>

              <!-- Action Row -->
              <div class="flex justify-between pt-4 border-t border-gray-100">
                <button mat-stroked-button matStepperPrevious class="piccollo-material-btn-stroked !h-[40px] !px-6 !text-[13px]">
                  Back
                </button>
                <button mat-flat-button color="primary" matStepperNext
                        class="!font-semibold !rounded-lg !h-[40px] !px-6 !text-[13px] tracking-wide shadow-sm">
                  Continue to Specs
                </button>
              </div>
            </div>
          </mat-step>

          <!-- Step 3: Specs & Features -->
          <mat-step>
            <ng-template matStepLabel>Specs & Features</ng-template>
            <div class="p-6 space-y-6 animate-[fadeIn_0.2s_ease-out]">
              <div class="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 class="text-[14px] font-bold text-brand-green uppercase tracking-wider m-0 leading-none">Specs & Key Features</h3>
                  <p class="text-[11.5px] text-[#777] mt-1.5 m-0">Provide technical capacity specs, materials description, and structural highlights.</p>
                </div>
                <span class="text-[11px] font-semibold text-brand-green/60 bg-brand-cream/50 px-2.5 py-1 rounded-full">Step 3 of 4</span>
              </div>
              
              <!-- Description -->
              <div class="flex flex-col gap-1.5 w-full">
                <label class="text-[12px] font-semibold text-gray-700">Detailed Product Description <span class="text-red-500">*</span></label>
                <mat-form-field class="w-full" appearance="outline">
                  <textarea matInput [(ngModel)]="productForm.description" required rows="5"
                            placeholder="e.g. Crafted from extreme durability high-grade canvas textiles with ergonomic straps, customized laptop pocket divider, waterproof canvas coatings, and sleek minimalist visual accents..."></textarea>
                </mat-form-field>
              </div>

              <!-- Specifications List -->
              <div class="space-y-3.5 border-t border-gray-100 pt-5">
                <h4 class="text-[12px] font-bold text-brand-green uppercase tracking-wider m-0 leading-none">Specifications (Bullet Points)</h4>
                
                <div class="flex gap-3 items-center">
                  <mat-form-field class="flex-1 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                    <input matInput [(ngModel)]="newSpec" placeholder="e.g. Capacity: 35 Liters" (keyup.enter)="addSpec()">
                  </mat-form-field>
                  <button mat-stroked-button (click)="addSpec()" class="piccollo-material-btn-stroked">
                    + Add Spec
                  </button>
                </div>

                <ul class="space-y-1.5 pl-0 list-none pt-1">
                  <li *ngFor="let spec of productForm.specifications; let i = index" 
                      class="flex items-center justify-between gap-3 p-2.5 bg-[#faf9f6] hover:bg-brand-cream/25 border border-brand-border/30 rounded-lg text-[13px] text-[#444] transition-all">
                    <span class="flex-1 truncate pr-2 font-medium">• {{ spec }}</span>
                    <button (click)="removeSpec(i)" class="p-1 rounded-full hover:bg-gray-200 border-0 bg-transparent text-[#c0392b] cursor-pointer flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </li>
                </ul>
              </div>

              <!-- Features List -->
              <div class="space-y-3.5 border-t border-gray-100 pt-5">
                <h4 class="text-[12px] font-bold text-brand-green uppercase tracking-wider m-0 leading-none">Key Features (Bullet Points)</h4>
                
                <div class="flex gap-3 items-center">
                  <mat-form-field class="flex-1 piccollo-compact-form-field" appearance="outline" subscriptSizing="dynamic">
                    <input matInput [(ngModel)]="newFeature" placeholder="e.g. Ergonomic foam-padded shoulder straps" (keyup.enter)="addFeature()">
                  </mat-form-field>
                  <button mat-stroked-button (click)="addFeature()" class="piccollo-material-btn-stroked">
                    + Add Feature
                  </button>
                </div>

                <ul class="space-y-1.5 pl-0 list-none pt-1">
                  <li *ngFor="let feat of productForm.features; let i = index" 
                      class="flex items-center justify-between gap-3 p-2.5 bg-[#faf9f6] hover:bg-brand-cream/25 border border-brand-border/30 rounded-lg text-[13px] text-[#444] transition-all">
                    <span class="flex-1 truncate pr-2 font-medium">• {{ feat }}</span>
                    <button (click)="removeFeature(i)" class="p-1 rounded-full hover:bg-gray-200 border-0 bg-transparent text-[#c0392b] cursor-pointer flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </li>
                </ul>
              </div>

              <!-- Action Row -->
              <div class="flex justify-between pt-4 border-t border-gray-100">
                <button mat-stroked-button matStepperPrevious class="piccollo-material-btn-stroked !h-[40px] !px-6 !text-[13px]">
                  Back
                </button>
                <button mat-flat-button color="primary" matStepperNext
                        class="!font-semibold !rounded-lg !h-[40px] !px-6 !text-[13px] tracking-wide shadow-sm">
                  Continue to Stock
                </button>
              </div>
            </div>
          </mat-step>

          <!-- Step 4: Stock & Inventory -->
          <mat-step>
            <ng-template matStepLabel>Stock & Inventory</ng-template>
            <div class="p-6 space-y-6 animate-[fadeIn_0.2s_ease-out]">
              <div class="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 class="text-[14px] font-bold text-brand-green uppercase tracking-wider m-0 leading-none">Stock & Warehouse Tracking</h3>
                  <p class="text-[11.5px] text-[#777] mt-1.5 m-0">Set warehouse counts, check automatic system limits, and preview customer views.</p>
                </div>
                <span class="text-[11px] font-semibold text-brand-green/60 bg-brand-cream/50 px-2.5 py-1 rounded-full">Step 4 of 4</span>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <!-- Left side: stock entry input -->
                <div class="space-y-4">
                  <div class="flex flex-col gap-1.5">
                    <label class="text-[12px] font-semibold text-gray-700">Available Warehouse Stock <span class="text-red-500">*</span></label>
                    <span class="text-[11.5px] text-[#666] leading-normal block">Specify the precise number of physically available units for online checkouts.</span>
                    <mat-form-field class="w-full piccollo-compact-form-field max-w-sm mt-1" appearance="outline" subscriptSizing="dynamic">
                      <input matInput type="number" [(ngModel)]="productForm.stock" placeholder="e.g. 50" min="0" required>
                    </mat-form-field>
                  </div>

                  <!-- Automatic updates rules list card -->
                  <div class="p-4 bg-brand-cream/35 border border-brand-border/40 rounded-xl space-y-2">
                    <span class="text-[11px] font-bold text-brand-green uppercase tracking-wider block">Automatic System Protocols</span>
                    <ul class="text-[12px] text-[#555] space-y-1.5 pl-4 list-disc leading-normal">
                      <li><strong>Checkout Decrements</strong>: Customer checkouts automatically decrement this number.</li>
                      <li><strong>Cancellation Recovery</strong>: Marking orders as cancelled will restock their contents automatically.</li>
                      <li><strong>Storefront Locks</strong>: Drop to <code>0</code> units triggers out-of-stock lockout preventions.</li>
                    </ul>
                  </div>
                </div>

                <!-- Right side: Dynamic customer simulator visual card -->
                <div class="space-y-4">
                  <span class="text-[12px] font-semibold text-gray-700 block">Real-time Customer Experience Simulator</span>
                  
                  <!-- In Stock Preview Card -->
                  <div *ngIf="productForm.stock >= 10" 
                       class="p-5 border border-emerald-100 bg-emerald-50/50 rounded-xl space-y-2.5 animate-[fadeIn_0.2s_ease-out]">
                    <div class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-full text-[11px] font-bold select-none leading-none">
                      <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>● In Stock (Active)</span>
                    </div>
                    <h4 class="text-[14px] font-semibold text-[#1c3d27]">Customer Storefront Experience:</h4>
                    <p class="text-[12.5px] text-[#2d5239] leading-relaxed">
                      Backpack is fully orderable. Standard <strong>"Add To Cart"</strong> and <strong>"Checkout Now"</strong> buttons are active.
                    </p>
                  </div>

                  <!-- Low Stock Alert Preview Card -->
                  <div *ngIf="productForm.stock > 0 && productForm.stock < 10" 
                       class="p-5 border border-amber-100 bg-amber-50/50 rounded-xl space-y-2.5 animate-[fadeIn_0.2s_ease-out]">
                    <div class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-100 text-amber-700 rounded-full text-[11px] font-bold select-none leading-none">
                      <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                      <span>● Low Stock Alert</span>
                    </div>
                    <h4 class="text-[14px] font-semibold text-[#5c3e12]">Customer Storefront Experience:</h4>
                    <p class="text-[12.5px] text-[#6d4d1d] leading-relaxed">
                      Backpack is orderable, but admin list signals warning badge. Advise replenishing units soon to avoid customer lockouts.
                    </p>
                  </div>

                  <!-- Out of Stock Lockout Preview Card -->
                  <div *ngIf="productForm.stock <= 0" 
                       class="p-5 border border-rose-100 bg-rose-50/50 rounded-xl space-y-2.5 animate-[fadeIn_0.2s_ease-out]">
                    <div class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 border border-rose-100 text-rose-700 rounded-full text-[11px] font-bold select-none leading-none">
                      <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                      <span>● Out of Stock Lockout</span>
                    </div>
                    <h4 class="text-[14px] font-semibold text-[#662025]">Customer Storefront Experience:</h4>
                    <p class="text-[12.5px] text-[#7d2c33] leading-relaxed">
                      Lockout is active. Standard checkout CTAs are hidden, and customers see a disabled <strong>"🚫 Out of Stock"</strong> button.
                    </p>
                  </div>
                </div>
              </div>

              <!-- Action Row -->
              <div class="flex justify-between pt-4 border-t border-gray-100">
                <button mat-stroked-button matStepperPrevious class="piccollo-material-btn-stroked !h-[40px] !px-6 !text-[13px]">
                  Back
                </button>
                <button mat-flat-button color="primary" (click)="submitForm()" [disabled]="formSubmitting"
                        class="!font-semibold !rounded-lg !h-[40px] !px-6 !text-[13px] tracking-wide shadow-sm disabled:opacity-50">
                  <span *ngIf="formSubmitting" class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block align-middle mr-1"></span>
                  {{ mode === 'create' ? 'Publish Backpack' : 'Save Details' }}
                </button>
              </div>
            </div>
          </mat-step>

        </mat-stepper>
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
    
    /* Fix alignment for label spacing inside Material form outline fields */
    ::ng-deep .mat-mdc-form-field {
      margin-bottom: 2px !important;
    }

    /* Customize the MatStepper styling for a premium look */
    ::ng-deep .custom-stepper {
      background: transparent !important;
    }
    ::ng-deep .custom-stepper .mat-horizontal-stepper-header-container {
      padding: 16px 24px 0 24px !important;
      border-bottom: 1px solid #e4ddd0 !important;
      background: #fafafa !important;
    }
    ::ng-deep .custom-stepper .mat-step-header {
      padding: 16px 12px !important;
      border-radius: 8px !important;
      transition: all 0.25s ease !important;
    }
    ::ng-deep .custom-stepper .mat-step-header:hover {
      background-color: rgba(245, 240, 232, 0.4) !important;
    }
    ::ng-deep .custom-stepper .mat-step-header .mat-step-icon {
      background-color: #eae4d8 !important;
      color: #1c3829 !important;
      font-weight: 600 !important;
      transition: all 0.25s ease !important;
    }
    ::ng-deep .custom-stepper .mat-step-header .mat-step-icon-selected {
      background-color: #1c3829 !important;
      color: #ffffff !important;
      box-shadow: 0 0 0 3px rgba(28, 56, 41, 0.15) !important;
    }
    ::ng-deep .custom-stepper .mat-step-header .mat-step-icon-state-edit {
      background-color: #d4a853 !important;
      color: #ffffff !important;
    }
    ::ng-deep .custom-stepper .mat-step-header .mat-step-label {
      font-family: 'Jost', sans-serif !important;
      font-size: 13.5px !important;
      font-weight: 500 !important;
      color: #666 !important;
      transition: all 0.25s ease !important;
    }
    ::ng-deep .custom-stepper .mat-step-header .mat-step-label-selected {
      color: #1c3829 !important;
      font-weight: 700 !important;
    }
    ::ng-deep .custom-stepper .mat-stepper-horizontal-line {
      border-top-color: #e4ddd0 !important;
    }
  `]
})
export class AdminProductEditComponent implements OnInit {
  mode: 'create' | 'edit' = 'create';
  productId: number | null = null;
  loading = false;
  formSubmitting = false;

  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  // New list inputs
  newSwatchHex = '';
  newGalleryUrl = '';
  newSpec = '';
  newFeature = '';

  // Taxonomy states
  categoriesList: any[] = [];
  filteredSubcategories: any[] = [];

  productForm = {
    name: '',
    category: '',
    subcategory: '',
    color: 'tan',
    img: '',
    price: 0,
    original: 0,
    stock: 50,
    dots: [] as string[],
    images: [] as string[],
    description: '',
    specifications: [] as string[],
    features: [] as string[]
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService
  ) { }

  ngOnInit(): void {
    this.loadCategories();
    this.route.paramMap.subscribe(params => {
      const idStr = params.get('id');
      if (idStr) {
        const id = parseInt(idStr);
        if (!isNaN(id)) {
          this.mode = 'edit';
          this.productId = id;
          this.loadProductDetails(id);
        }
      } else {
        this.mode = 'create';
        this.productId = null;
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

  loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: (res) => {
        this.categoriesList = res || [];
        this.onCategoryChange();
      },
      error: (err) => {
        console.error('Failed to load categories:', err);
      }
    });
  }

  onCategoryChange(): void {
    const selectedCat = this.categoriesList.find(c => c.name === this.productForm.category);
    this.filteredSubcategories = selectedCat ? selectedCat.subcategories || [] : [];
    
    // Clear subcategory if it's no longer valid under the new parent category
    if (this.productForm.subcategory && !this.filteredSubcategories.some(s => s.name === this.productForm.subcategory)) {
      this.productForm.subcategory = '';
    }
  }

  loadProductDetails(id: number): void {
    this.loading = true;
    this.productService.getProductById(id).subscribe({
      next: (p: Product) => {
        // Map details (supporting comma-separated database string arrays fallback)
        this.productForm = {
          name: p.name || '',
          category: p.category || '',
          subcategory: (p as any).subcategory || '',
          color: p.color || 'tan',
          img: p.img || '',
          price: p.price || 0,
          original: p.original || 0,
          stock: p.stock !== undefined ? p.stock : 50,
          dots: Array.isArray(p.dots) ? [...p.dots] : (p.dots ? (p.dots as any).split(',') : []),
          images: Array.isArray(p.images) ? [...p.images] : (p.images ? (p.images as any).split(',') : []),
          description: p.description || '',
          specifications: Array.isArray(p.specifications) ? [...p.specifications] : (p.specifications ? (p.specifications as any).split(',') : []),
          features: Array.isArray(p.features) ? [...p.features] : (p.features ? (p.features as any).split(',') : [])
        };
        this.onCategoryChange();
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load product details:', err);
        this.showToast('Could not load detailed backpack specifications. Check server connection.', 'error');
        this.loading = false;
      }
    });
  }

  // Interactive Swatches helpers
  addSwatch(): void {
    const hex = this.newSwatchHex.trim();
    if (hex) {
      if (!this.productForm.dots.includes(hex)) {
        this.productForm.dots.push(hex);
      }
      this.newSwatchHex = '';
    }
  }

  removeSwatch(idx: number): void {
    this.productForm.dots.splice(idx, 1);
  }

  // Gallery items helpers
  addGalleryImage(): void {
    const url = this.newGalleryUrl.trim();
    if (url) {
      if (!this.productForm.images.includes(url)) {
        this.productForm.images.push(url);
      }
      this.newGalleryUrl = '';
    }
  }

  removeGalleryImage(idx: number): void {
    this.productForm.images.splice(idx, 1);
  }

  // Specs helpers
  addSpec(): void {
    const txt = this.newSpec.trim();
    if (txt) {
      this.productForm.specifications.push(txt);
      this.newSpec = '';
    }
  }

  removeSpec(idx: number): void {
    this.productForm.specifications.splice(idx, 1);
  }

  // Features helpers
  addFeature(): void {
    const txt = this.newFeature.trim();
    if (txt) {
      this.productForm.features.push(txt);
      this.newFeature = '';
    }
  }

  removeFeature(idx: number): void {
    this.productForm.features.splice(idx, 1);
  }

  // Form Submit Action
  submitForm(): void {
    if (!this.productForm.name.trim()) {
      alert('Please enter a product design name.');
      return;
    }
    if (!this.productForm.img.trim()) {
      alert('Please provide a cover display image URL.');
      return;
    }
    if (this.productForm.price <= 0) {
      alert('Please define a valid product price higher than $0.');
      return;
    }
    if (this.productForm.stock < 0) {
      alert('Stock count cannot be negative.');
      return;
    }

    this.formSubmitting = true;

    const payload = {
      ...this.productForm,
      dots: this.productForm.dots,
      images: this.productForm.images.length > 0 ? this.productForm.images : [this.productForm.img],
      specifications: this.productForm.specifications,
      features: this.productForm.features
    };

    if (this.mode === 'create') {
      this.productService.createProduct(payload).subscribe({
        next: (res) => {
          this.showToast(`Product "${res.product.name}" created and cataloged successfully.`);
          setTimeout(() => {
            this.router.navigate(['/admin/products']);
          }, 1500);
        },
        error: (err) => {
          console.error('Failed to create product:', err);
          alert(err.error?.error || 'Failed to create new product. Check connection.');
          this.formSubmitting = false;
        }
      });
    } else {
      if (this.productId !== null) {
        this.productService.updateProduct(this.productId, payload).subscribe({
          next: (res) => {
            this.showToast(`Details for product "${res.product.name}" saved successfully.`);
            setTimeout(() => {
              this.router.navigate(['/admin/products']);
            }, 1500);
          },
          error: (err) => {
            console.error('Failed to save details:', err);
            alert(err.error?.error || 'Failed to update product details in database.');
            this.formSubmitting = false;
          }
        });
      }
    }
  }
}
