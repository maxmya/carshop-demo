import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { AuthService } from '../../core/services/auth.service';
import { Category, Product, ProductRequest } from '../../core/models/product.model';
import { ImageHelper } from '../../core/utils/image-fallback';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-page">
      <div class="container admin-container">
        <!-- Admin Header -->
        <div class="admin-header">
          <div>
            <span class="admin-tag">ADMINISTRATION CONSOLE</span>
            <h1 class="admin-title">Inventory & Product Management</h1>
            <p class="admin-sub">Manage vehicle models, aftermarket parts, stock availability, and catalog specifications.</p>
          </div>

          <div class="header-actions">
            <button type="button" class="btn btn-secondary" (click)="openCategoryModal()">
              + New Category
            </button>
            <button type="button" class="btn btn-primary" (click)="openAddProductModal()">
              + Add New Product
            </button>
          </div>
        </div>

        <!-- KPI Summary Cards -->
        <div class="kpi-grid">
          <div class="card kpi-card">
            <div class="kpi-label">Total Products</div>
            <div class="kpi-val">{{ products.length }}</div>
            <div class="kpi-sub">Across {{ categories.length }} categories</div>
          </div>

          <div class="card kpi-card">
            <div class="kpi-label">Stock Units</div>
            <div class="kpi-val">{{ totalStockUnits() }}</div>
            <div class="kpi-sub">Total physical units</div>
          </div>

          <div class="card kpi-card">
            <div class="kpi-label">Inventory Valuation</div>
            <div class="kpi-val highlight">\${{ totalInventoryValue() | number:'1.0-0' }}</div>
            <div class="kpi-sub">Retail stock value</div>
          </div>

          <div class="card kpi-card">
            <div class="kpi-label">Low Stock Alerts</div>
            <div class="kpi-val" [class.alert-val]="lowStockCount() > 0">{{ lowStockCount() }}</div>
            <div class="kpi-sub">Items with &le; 3 units</div>
          </div>
        </div>

        <!-- Table Controls (Search, Filter) -->
        <div class="table-controls">
          <div class="search-box">
            <input
              type="text"
              class="form-input"
              [(ngModel)]="searchFilter"
              (input)="applyFilter()"
              placeholder="Filter by name, brand, or SKU..."
            />
          </div>

          <div class="category-filter">
            <select class="form-select" [(ngModel)]="categoryFilter" (change)="applyFilter()">
              <option [ngValue]="null">All Categories</option>
              <option *ngFor="let cat of categories" [ngValue]="cat.id">{{ cat.name }}</option>
            </select>
          </div>
        </div>

        <!-- Feedback Alert -->
        <div class="alert-banner" *ngIf="alertMessage" [class.success]="alertType === 'success'" [class.error]="alertType === 'error'">
          {{ alertMessage }}
        </div>

        <!-- Inventory Table Card -->
        <div class="card table-card">
          <table class="inventory-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock Quantity</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngIf="filteredProducts.length === 0">
                <td colspan="7" class="empty-table-cell">No products match your filter criteria.</td>
              </tr>

              <tr *ngFor="let prod of filteredProducts">
                <!-- Product & Image -->
                <td class="product-cell">
                  <img
                    [src]="getImageUrl(prod)"
                    [alt]="prod.name"
                    class="table-thumb"
                    (error)="onImageError($event, prod)"
                  />
                  <div class="product-names">
                    <span class="table-brand">{{ prod.brand }} {{ prod.modelYear ? '(' + prod.modelYear + ')' : '' }}</span>
                    <strong class="table-prod-name">{{ prod.name }}</strong>
                  </div>
                </td>

                <!-- Category -->
                <td>
                  <span class="badge badge-blue">{{ prod.categoryName || 'General' }}</span>
                </td>

                <!-- SKU -->
                <td>
                  <span class="sku-pill">{{ prod.sku }}</span>
                </td>

                <!-- Price -->
                <td class="price-cell">
                  \${{ prod.price | number:'1.2-2' }}
                </td>

                <!-- Stock Controls -->
                <td>
                  <div class="stock-editor">
                    <button class="stock-btn" (click)="quickAdjustStock(prod, -1)" [disabled]="prod.stockQuantity <= 0">-</button>
                    <span class="stock-num" [class.low-stock]="prod.stockQuantity <= 3">{{ prod.stockQuantity }}</span>
                    <button class="stock-btn" (click)="quickAdjustStock(prod, 1)">+</button>
                  </div>
                </td>

                <!-- Featured -->
                <td>
                  <span class="badge" [class.badge-green]="prod.featured" [class.badge-secondary]="!prod.featured">
                    {{ prod.featured ? 'Yes' : 'No' }}
                  </span>
                </td>

                <!-- Actions -->
                <td class="actions-cell">
                  <button type="button" class="btn btn-secondary btn-sm" (click)="openEditModal(prod)">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" (click)="confirmDelete(prod)">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Add/Edit Product Modal -->
      <div class="modal-backdrop" *ngIf="showProductModal" (click)="closeProductModal()">
        <div class="modal-content admin-modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ isEditMode ? 'Edit Product Item' : 'Add New Product Item' }}</h3>
            <button class="modal-close-btn" (click)="closeProductModal()">✕</button>
          </div>

          <form (ngSubmit)="saveProduct()" class="product-form">
            <div class="form-row">
              <div class="form-group flex-2">
                <label class="form-label">Product Name *</label>
                <input type="text" class="form-input" [(ngModel)]="formData.name" name="name" required placeholder="e.g. Porsche 911 GT3 RS" />
              </div>
              <div class="form-group flex-1">
                <label class="form-label">Brand *</label>
                <input type="text" class="form-input" [(ngModel)]="formData.brand" name="brand" required placeholder="e.g. Porsche" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group flex-1">
                <label class="form-label">Category *</label>
                <select class="form-select" [(ngModel)]="formData.categoryId" name="categoryId" required>
                  <option *ngFor="let cat of categories" [ngValue]="cat.id">{{ cat.name }}</option>
                </select>
              </div>
              <div class="form-group flex-1">
                <label class="form-label">Model Year (Optional)</label>
                <input type="number" class="form-input" [(ngModel)]="formData.modelYear" name="modelYear" placeholder="2024" />
              </div>
              <div class="form-group flex-1">
                <label class="form-label">SKU *</label>
                <input type="text" class="form-input" [(ngModel)]="formData.sku" name="sku" required placeholder="CAR-P911-GT3" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group flex-1">
                <label class="form-label">Price (USD) *</label>
                <input type="number" step="0.01" class="form-input" [(ngModel)]="formData.price" name="price" required placeholder="220000" />
              </div>
              <div class="form-group flex-1">
                <label class="form-label">Initial Stock Quantity *</label>
                <input type="number" class="form-input" [(ngModel)]="formData.stockQuantity" name="stockQuantity" required min="0" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Image URL</label>
              <input type="url" class="form-input" [(ngModel)]="formData.imageUrl" name="imageUrl" placeholder="https://..." />
            </div>

            <div class="form-group">
              <label class="form-label">Technical Specifications (Separated by |)</label>
              <input type="text" class="form-input" [(ngModel)]="formData.specifications" name="specifications" placeholder="Engine: 4.0L Boxer 6 | Power: 518 HP | 0-60: 3.0s" />
            </div>

            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea class="form-textarea" [(ngModel)]="formData.description" name="description" placeholder="Provide product overview, features, and track specifications..."></textarea>
            </div>

            <div class="form-group checkbox-group">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="formData.featured" name="featured" />
                Feature this product prominently on storefront
              </label>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="closeProductModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="saving">
                {{ saving ? 'Saving...' : (isEditMode ? 'Update Product' : 'Create Product') }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Add Category Modal -->
      <div class="modal-backdrop" *ngIf="showCategoryModal" (click)="closeCategoryModal()">
        <div class="modal-content category-modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Add New Category</h3>
            <button class="modal-close-btn" (click)="closeCategoryModal()">✕</button>
          </div>

          <form (ngSubmit)="saveCategory()" class="category-form">
            <div class="form-group">
              <label class="form-label">Category Name *</label>
              <input type="text" class="form-input" [(ngModel)]="newCategory.name" name="catName" required placeholder="e.g. Aero & Bodywork" />
            </div>
            <div class="form-group">
              <label class="form-label">Description</label>
              <input type="text" class="form-input" [(ngModel)]="newCategory.description" name="catDesc" placeholder="Carbon splitters, wings, and diffusers" />
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="closeCategoryModal()">Cancel</button>
              <button type="submit" class="btn btn-primary">Create Category</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div class="modal-backdrop" *ngIf="productToDelete" (click)="productToDelete = null">
        <div class="modal-content confirm-modal" (click)="$event.stopPropagation()">
          <h3>Confirm Product Deletion</h3>
          <p>Are you sure you want to remove <strong>{{ productToDelete.name }}</strong> (SKU: {{ productToDelete.sku }}) from the active database?</p>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="productToDelete = null">Cancel</button>
            <button type="button" class="btn btn-danger" (click)="executeDelete()">Delete Permanently</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-page {
      padding: var(--space-xl) 0 var(--space-2xl);
    }

    .admin-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: var(--space-xl);
      gap: var(--space-lg);
    }

    .admin-tag {
      font-size: 0.75rem;
      font-weight: 800;
      letter-spacing: 0.1em;
      color: var(--accent-amber);
      text-transform: uppercase;
    }

    .admin-title {
      font-size: 1.85rem;
      font-weight: 800;
      color: var(--text-main);
      margin: 0.2rem 0 0.4rem;
    }

    .admin-sub {
      color: var(--text-muted);
      font-size: 0.9rem;
    }

    .header-actions {
      display: flex;
      gap: 0.75rem;
    }

    /* KPI Grid */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: var(--space-md);
      margin-bottom: var(--space-xl);
    }

    .kpi-card {
      padding: var(--space-md);
    }

    .kpi-label {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .kpi-val {
      font-size: 1.8rem;
      font-weight: 800;
      color: var(--text-main);
      margin: 0.2rem 0;
    }

    .kpi-val.highlight {
      color: var(--accent-cyan);
    }

    .kpi-val.alert-val {
      color: var(--accent-rose);
    }

    .kpi-sub {
      font-size: 0.75rem;
      color: var(--text-dim);
    }

    /* Table Controls */
    .table-controls {
      display: flex;
      gap: var(--space-md);
      margin-bottom: var(--space-md);
    }

    .search-box {
      flex: 1;
    }

    .category-filter {
      width: 200px;
    }

    /* Alert Banner */
    .alert-banner {
      padding: 0.75rem 1rem;
      border-radius: var(--radius-md);
      margin-bottom: var(--space-md);
      font-size: 0.9rem;
      font-weight: 600;
    }

    .alert-banner.success {
      background-color: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.3);
      color: var(--accent-emerald);
    }

    .alert-banner.error {
      background-color: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: var(--accent-rose);
    }

    /* Table */
    .table-card {
      overflow-x: auto;
    }

    .inventory-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    .inventory-table th {
      background-color: var(--bg-surface-elevated);
      padding: 0.85rem 1rem;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      border-bottom: 1px solid var(--border-subtle);
    }

    .inventory-table td {
      padding: 0.85rem 1rem;
      border-bottom: 1px solid var(--border-subtle);
      font-size: 0.85rem;
      vertical-align: middle;
    }

    .inventory-table tr:hover {
      background-color: rgba(255, 255, 255, 0.02);
    }

    .empty-table-cell {
      text-align: center;
      padding: 2rem !important;
      color: var(--text-dim);
    }

    .product-cell {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .table-thumb {
      width: 48px;
      height: 48px;
      object-fit: cover;
      border-radius: var(--radius-sm);
      background-color: #080b12;
    }

    .product-names {
      display: flex;
      flex-direction: column;
    }

    .table-brand {
      font-size: 0.7rem;
      color: var(--accent-cyan);
      font-weight: 700;
      text-transform: uppercase;
    }

    .table-prod-name {
      color: var(--text-main);
    }

    .sku-pill {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--text-muted);
      background: var(--bg-surface-elevated);
      padding: 0.2rem 0.4rem;
      border-radius: var(--radius-sm);
    }

    .price-cell {
      font-weight: 700;
      color: var(--text-main);
    }

    .stock-editor {
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }

    .stock-btn {
      background: var(--bg-surface-elevated);
      border: 1px solid var(--border-subtle);
      color: var(--text-main);
      width: 22px;
      height: 22px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stock-btn:hover:not(:disabled) {
      border-color: var(--accent-cyan);
      color: var(--accent-cyan);
    }

    .stock-btn:disabled {
      opacity: 0.3;
    }

    .stock-num {
      font-weight: 700;
      min-width: 24px;
      text-align: center;
    }

    .stock-num.low-stock {
      color: var(--accent-rose);
    }

    .badge-secondary {
      background: rgba(107, 114, 128, 0.2);
      color: var(--text-dim);
    }

    .actions-cell {
      display: flex;
      gap: 0.4rem;
    }

    /* Modal styles */
    .admin-modal, .category-modal, .confirm-modal {
      padding: var(--space-xl);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-lg);
    }

    .modal-header h3 {
      font-size: 1.25rem;
      font-weight: 800;
    }

    .modal-close-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-size: 1.1rem;
      cursor: pointer;
    }

    .form-row {
      display: flex;
      gap: var(--space-md);
    }

    .flex-1 { flex: 1; }
    .flex-2 { flex: 2; }

    .checkbox-group {
      margin-top: 0.5rem;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      color: var(--text-main);
      cursor: pointer;
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: var(--space-md);
      margin-top: var(--space-xl);
      border-top: 1px solid var(--border-subtle);
      padding-top: var(--space-md);
    }

    .confirm-modal h3 {
      color: var(--accent-rose);
      margin-bottom: var(--space-sm);
    }

    .confirm-modal p {
      color: var(--text-muted);
      font-size: 0.9rem;
      line-height: 1.5;
    }

    @media (max-width: 768px) {
      .admin-header {
        flex-direction: column;
      }
      .form-row {
        flex-direction: column;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  productService = inject(ProductService);
  authService = inject(AuthService);
  cdr = inject(ChangeDetectorRef);

  products: Product[] = [];
  categories: Category[] = [];
  filteredProducts: Product[] = [];

  searchFilter = '';
  categoryFilter: number | null = null;

  showProductModal = false;
  showCategoryModal = false;
  isEditMode = false;
  editingProductId: number | null = null;
  saving = false;

  alertMessage = '';
  alertType: 'success' | 'error' = 'success';

  productToDelete: Product | null = null;

  formData: ProductRequest = this.getEmptyForm();
  newCategory = { name: '', description: '' };

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: res => {
        if (res.data) {
          this.categories = res.data;
          this.cdr.markForCheck();
        }
      }
    });
  }

  loadProducts(): void {
    this.productService.getAllProducts().subscribe({
      next: res => {
        if (res.data) {
          this.products = res.data;
          this.applyFilter();
          this.cdr.markForCheck();
        }
      }
    });
  }

  applyFilter(): void {
    let list = [...this.products];
    if (this.categoryFilter !== null) {
      list = list.filter(p => p.categoryId === this.categoryFilter);
    }
    if (this.searchFilter.trim()) {
      const q = this.searchFilter.toLowerCase().trim();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    }
    this.filteredProducts = list;
  }

  totalStockUnits(): number {
    return this.products.reduce((sum, p) => sum + p.stockQuantity, 0);
  }

  totalInventoryValue(): number {
    return this.products.reduce((sum, p) => sum + (p.price * p.stockQuantity), 0);
  }

  lowStockCount(): number {
    return this.products.filter(p => p.stockQuantity <= 3).length;
  }

  openAddProductModal(): void {
    this.isEditMode = false;
    this.editingProductId = null;
    this.formData = this.getEmptyForm();
    if (this.categories.length > 0) {
      this.formData.categoryId = this.categories[0].id;
    }
    this.showProductModal = true;
  }

  openEditModal(product: Product): void {
    this.isEditMode = true;
    this.editingProductId = product.id;
    this.formData = {
      name: product.name,
      brand: product.brand,
      modelYear: product.modelYear || null,
      categoryId: product.categoryId,
      price: product.price,
      stockQuantity: product.stockQuantity,
      sku: product.sku,
      description: product.description || '',
      imageUrl: product.imageUrl || '',
      featured: product.featured || false,
      specifications: product.specifications || ''
    };
    this.showProductModal = true;
  }

  closeProductModal(): void {
    this.showProductModal = false;
  }

  openCategoryModal(): void {
    this.newCategory = { name: '', description: '' };
    this.showCategoryModal = true;
  }

  closeCategoryModal(): void {
    this.showCategoryModal = false;
  }

  saveCategory(): void {
    if (!this.newCategory.name.trim()) return;

    this.productService.createCategory(this.newCategory).subscribe({
      next: res => {
        if (res.data) {
          this.categories.push(res.data);
          this.showAlert(`Category "${res.data.name}" created successfully!`, 'success');
          this.closeCategoryModal();
          this.cdr.markForCheck();
        }
      },
      error: err => {
        this.showAlert(err.error?.message || 'Failed to create category', 'error');
      }
    });
  }

  saveProduct(): void {
    this.saving = true;

    if (this.isEditMode && this.editingProductId) {
      this.productService.updateProduct(this.editingProductId, this.formData).subscribe({
        next: res => {
          this.saving = false;
          this.showAlert(`Product "${res.data.name}" updated successfully!`, 'success');
          this.closeProductModal();
          this.loadProducts();
        },
        error: err => {
          this.saving = false;
          this.showAlert(err.error?.message || 'Failed to update product', 'error');
        }
      });
    } else {
      this.productService.createProduct(this.formData).subscribe({
        next: res => {
          this.saving = false;
          this.showAlert(`Product "${res.data.name}" added to catalog!`, 'success');
          this.closeProductModal();
          this.loadProducts();
        },
        error: err => {
          this.saving = false;
          this.showAlert(err.error?.message || 'Failed to create product', 'error');
        }
      });
    }
  }

  quickAdjustStock(product: Product, delta: number): void {
    const newQty = product.stockQuantity + delta;
    if (newQty < 0) return;

    this.productService.updateStock(product.id, newQty).subscribe({
      next: res => {
        product.stockQuantity = res.data.stockQuantity;
        this.cdr.markForCheck();
      },
      error: err => {
        this.showAlert(err.error?.message || 'Failed to update stock', 'error');
      }
    });
  }

  confirmDelete(product: Product): void {
    this.productToDelete = product;
  }

  executeDelete(): void {
    if (!this.productToDelete) return;
    const id = this.productToDelete.id;
    const name = this.productToDelete.name;

    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.productToDelete = null;
        this.showAlert(`Product "${name}" deleted from catalog.`, 'success');
        this.loadProducts();
      },
      error: err => {
        this.productToDelete = null;
        this.showAlert(err.error?.message || 'Failed to delete product', 'error');
      }
    });
  }

  showAlert(message: string, type: 'success' | 'error'): void {
    this.alertMessage = message;
    this.alertType = type;
    setTimeout(() => {
      this.alertMessage = '';
      this.cdr.markForCheck();
    }, 4000);
  }

  getImageUrl(product: Product): string {
    if (product.imageUrl && product.imageUrl.startsWith('data:image')) {
      return product.imageUrl;
    }
    return product.imageUrl || ImageHelper.getFallbackImage(product.sku, product.categoryName);
  }

  onImageError(event: Event, product: Product): void {
    const target = event.target as HTMLImageElement;
    if (target) {
      target.src = ImageHelper.getFallbackImage(product.sku, product.categoryName);
    }
  }

  private getEmptyForm(): ProductRequest {
    return {
      name: '',
      brand: '',
      modelYear: 2024,
      categoryId: 1,
      price: 0,
      stockQuantity: 1,
      sku: '',
      description: '',
      imageUrl: '',
      featured: false,
      specifications: ''
    };
  }
}
