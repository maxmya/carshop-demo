import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { Category, Product } from '../../core/models/product.model';
import { Vendor } from '../../core/models/vendor.model';
import { ProductDetailModalComponent } from '../product-detail-modal/product-detail-modal.component';
import { ImageHelper } from '../../core/utils/image-fallback';

@Component({
  selector: 'app-customer-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductDetailModalComponent],
  template: `
    <div class="catalog-page">
      <!-- Clean Practical Header -->
      <section class="catalog-header">
        <div class="container header-content">
          <h1 class="header-title">كتالوج قطع الغيار والزيوت المعتمدة</h1>
          <p class="header-subtitle">
            تصفح قطع الغيار الأصلية وزيوت المحركات مع إمكانية الدفع عند الاستلام كاش.
          </p>

          <!-- Search Bar with Part Number & Keyword lookup -->
          <div class="search-box">
            <input
              type="text"
              class="search-input"
              [(ngModel)]="searchQuery"
              (input)="onSearchInput()"
              placeholder="ابحث برقم القطعة (Part Number) أو اسم القطعة أو اللزوجة..."
            />
            <button class="search-btn" (click)="executeSearch()">بحث</button>
          </div>
        </div>
      </section>

      <!-- Main Content Container -->
      <div class="container catalog-container">
        <!-- Categories Horizontal Filter Bar -->
        <div class="categories-bar" *ngIf="categories.length > 0">
          <button
            type="button"
            class="cat-pill"
            [class.active]="selectedCategoryId === null && !showOilsOnly"
            (click)="selectCategory(null)"
          >
            جميع الأقسام
          </button>
          <button
            type="button"
            class="cat-pill"
            [class.active]="showOilsOnly"
            (click)="toggleOilsOnly()"
          >
            🛢️ قسم زيوت المحركات
          </button>
          <button
            *ngFor="let cat of categories"
            type="button"
            class="cat-pill"
            [class.active]="selectedCategoryId === cat.id && !showOilsOnly"
            (click)="selectCategory(cat.id)"
          >
            {{ cat.nameAr || cat.name }}
          </button>
        </div>

        <!-- Vendor (Seller) Filter -->
        <div class="vendor-filter-bar">
          <label class="vendor-filter-label" for="vendorFilter">البائع:</label>
          <select
            id="vendorFilter"
            class="vendor-select"
            [(ngModel)]="selectedVendorFilter"
            (ngModelChange)="applyFilters()"
          >
            <option value="ALL">جميع البائعين</option>
            <option value="HOUSE">{{ houseStoreLabel }}</option>
            <option *ngFor="let v of vendors" [value]="v.id">{{ v.storeNameAr || v.storeName }}</option>
          </select>
        </div>

        <!-- Oil Viscosity Filter Tabs (Shown when in Oils view) -->
        <div class="viscosity-bar" *ngIf="showOilsOnly">
          <span class="viscosity-label">لزوجة الزيت:</span>
          <button
            *ngFor="let visc of oilViscosities"
            type="button"
            class="visc-pill"
            [class.active]="selectedViscosity === visc"
            (click)="selectViscosity(visc)"
          >
            {{ visc === 'ALL' ? 'الكل' : visc }}
          </button>
        </div>

        <!-- Loading State -->
        <div class="loading-state" *ngIf="loading">
          <p>جاري تحميل المنتجات من المخزن...</p>
        </div>

        <!-- Empty State -->
        <div class="empty-state card" *ngIf="!loading && filteredProducts.length === 0">
          <div class="empty-icon">📦</div>
          <h3>لا توجد منتجات مطابقة حالياً</h3>
          <p>جرّب تعديل كلمات البحث أو اختيار قسم آخر.</p>
          <button class="btn btn-secondary btn-sm" (click)="resetFilters()">إعادة ضبط البحث</button>
        </div>

        <!-- Products Grid -->
        <div class="products-grid" *ngIf="!loading && filteredProducts.length > 0">
          <div class="card product-card" *ngFor="let product of filteredProducts">
            <!-- Product Image -->
            <div class="product-img-wrapper" (click)="openProductDetail(product)">
              <img
                [src]="getProductImage(product)"
                [alt]="product.nameAr || product.name"
                class="product-img"
                (error)="onImageError($event, product)"
                loading="lazy"
              />
              <span class="oil-tag" *ngIf="product.isOil">{{ product.oilViscosity || 'زيت محرك' }}</span>
              <span class="stock-tag" [class.out]="product.stockQuantity <= 0">
                {{ product.stockQuantity > 0 ? 'متوفر بالمخزن' : 'غير متوفر' }}
              </span>
            </div>

            <!-- Product Details -->
            <div class="product-info">
              <div class="product-meta">
                <span class="product-brand">{{ product.brand || 'معتمد' }}</span>
                <span class="product-part-num" *ngIf="product.partNumber">رقم: {{ product.partNumber }}</span>
              </div>

              <h3 class="product-title" (click)="openProductDetail(product)">
                {{ product.nameAr || product.name }}
              </h3>

              <span class="vendor-badge" [class.house]="!product.vendorName">
                يباع بواسطة {{ product.vendorName || houseStoreLabel }}
              </span>

              <div class="product-footer">
                <div class="price-tag">
                  <span>{{ product.price | number:'1.2-2' }}</span>
                  <span class="price-currency">ج.م</span>
                </div>

                <button
                  class="btn btn-primary btn-sm"
                  [disabled]="product.stockQuantity <= 0"
                  (click)="addToCart(product, $event)"
                >
                  أضف للسلة
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Product Detail Modal -->
      <app-product-detail-modal
        *ngIf="selectedProductForModal"
        [product]="selectedProductForModal"
        (closeDialog)="selectedProductForModal = null"
      ></app-product-detail-modal>
    </div>
  `,
  styles: [`
    .catalog-page {
      padding-bottom: 4rem;
    }

    .catalog-header {
      background-color: var(--color-surface);
      border-bottom: 1px solid var(--color-border);
      padding: 2.5rem 0;
      margin-bottom: 2rem;
    }

    .header-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 0.75rem;
    }

    .header-title {
      font-size: 2rem;
      font-weight: 900;
      color: var(--color-text);
    }

    .header-subtitle {
      color: var(--color-text-secondary);
      font-size: 1rem;
      max-width: 600px;
    }

    .search-box {
      display: flex;
      width: 100%;
      max-width: 620px;
      margin-top: 1rem;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      overflow: hidden;
      background-color: var(--color-surface);
      box-shadow: var(--shadow-sm);
    }

    .search-input {
      flex: 1;
      background: transparent;
      border: none;
      color: var(--color-text);
      padding: 0.85rem 1.25rem;
      outline: none;
      font-size: 0.95rem;
    }

    .search-input::placeholder {
      color: var(--color-text-muted);
    }

    .search-btn {
      background-color: var(--color-primary);
      color: #ffffff;
      border: none;
      padding: 0 1.5rem;
      font-weight: 800;
      cursor: pointer;
      transition: background-color var(--transition-fast);
    }

    .search-btn:hover {
      background-color: var(--color-primary-hover);
    }

    .categories-bar {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      padding-bottom: 0.75rem;
      margin-bottom: 1.25rem;
    }

    .cat-pill {
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      color: var(--color-text-secondary);
      padding: 0.45rem 1rem;
      border-radius: var(--radius-base);
      font-weight: 700;
      font-size: 0.85rem;
      cursor: pointer;
      white-space: nowrap;
      transition: all var(--transition-fast);
    }

    .cat-pill:hover {
      border-color: var(--color-primary);
      color: var(--color-primary);
    }

    .cat-pill.active {
      background-color: var(--color-primary);
      color: #ffffff;
      border-color: var(--color-primary);
    }

    .vendor-filter-bar {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1.25rem;
    }

    .vendor-filter-label {
      font-size: 0.85rem;
      font-weight: 800;
      color: var(--color-text-secondary);
      white-space: nowrap;
    }

    .vendor-select {
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      color: var(--color-text);
      padding: 0.4rem 0.75rem;
      border-radius: var(--radius-base);
      font-weight: 700;
      font-size: 0.85rem;
      min-width: 200px;
      cursor: pointer;
    }

    .vendor-badge {
      align-self: flex-start;
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--color-secondary);
      background-color: var(--color-surface-hover);
      border: 1px solid var(--color-border);
      padding: 0.1rem 0.5rem;
      border-radius: var(--radius-sm);
    }

    .vendor-badge.house {
      color: var(--color-primary);
    }

    .viscosity-bar {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      overflow-x: auto;
      margin-bottom: 1.5rem;
      padding: 0.5rem 0.75rem;
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-base);
    }

    .viscosity-label {
      font-size: 0.85rem;
      font-weight: 800;
      color: var(--color-primary);
      white-space: nowrap;
    }

    .visc-pill {
      background: transparent;
      border: 1px solid var(--color-border);
      color: var(--color-text-secondary);
      padding: 0.25rem 0.6rem;
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }

    .visc-pill.active {
      background-color: var(--color-primary);
      color: #ffffff;
      border-color: var(--color-primary);
    }

    .loading-state, .empty-state {
      text-align: center;
      padding: 3rem 1.5rem;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }

    .empty-icon {
      font-size: 3rem;
    }

    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1.25rem;
    }

    .product-card {
      display: flex;
      flex-direction: column;
      padding: 0;
      overflow: hidden;
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm);
    }

    .product-img-wrapper {
      position: relative;
      width: 100%;
      height: 180px;
      background-color: var(--color-surface-hover);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .product-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform var(--transition-normal);
    }

    .product-card:hover .product-img {
      transform: scale(1.03);
    }

    .oil-tag {
      position: absolute;
      top: 0.5rem;
      right: 0.5rem;
      background-color: var(--color-primary);
      color: #ffffff;
      font-size: 0.75rem;
      font-weight: 900;
      padding: 0.15rem 0.5rem;
      border-radius: var(--radius-sm);
    }

    .stock-tag {
      position: absolute;
      bottom: 0.5rem;
      left: 0.5rem;
      background-color: var(--color-success-bg);
      color: var(--color-success);
      border: 1px solid rgba(16, 185, 129, 0.3);
      font-size: 0.7rem;
      font-weight: 700;
      padding: 0.1rem 0.4rem;
      border-radius: var(--radius-sm);
    }

    .stock-tag.out {
      background-color: var(--color-error-bg);
      color: var(--color-error);
      border-color: rgba(239, 68, 68, 0.3);
    }

    .product-info {
      padding: 1rem;
      display: flex;
      flex-direction: column;
      flex: 1;
      gap: 0.5rem;
    }

    .product-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    .product-brand {
      color: var(--color-primary);
      font-weight: 700;
    }

    .product-title {
      font-size: 1rem;
      font-weight: 800;
      color: var(--color-text);
      cursor: pointer;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .product-title:hover {
      color: var(--color-primary);
    }

    .product-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: auto;
      padding-top: 0.75rem;
      border-top: 1px solid var(--color-border-subtle);
    }
  `]
})
export class CustomerCatalogComponent implements OnInit {
  productService = inject(ProductService);
  cartService = inject(CartService);
  cdr = inject(ChangeDetectorRef);

  products: Product[] = [];
  categories: Category[] = [];
  filteredProducts: Product[] = [];

  loading = true;
  searchQuery = '';
  selectedCategoryId: number | null = null;
  showOilsOnly = false;
  selectedViscosity = 'ALL';
  /** 'ALL', 'HOUSE' (products with no vendor) or a vendor id as a string. */
  selectedVendorFilter = 'ALL';
  vendors: Vendor[] = [];
  readonly houseStoreLabel = 'متجر كارشوب الرئيسي';

  oilViscosities = ['ALL', '0W-20', '5W-30', '5W-40', '10W-40', '15W-40', '20W-50'];
  selectedProductForModal: Product | null = null;

  ngOnInit(): void {
    this.loadCatalog();
  }

  loadCatalog(): void {
    this.loading = true;
    this.productService.getActiveCategories().subscribe({
      next: res => {
        if (res.data) {
          this.categories = res.data;
        }
      }
    });

    // Vendor list is optional: if it fails, the filter still offers "all" and the house store.
    this.productService.getVendors().subscribe({
      next: res => {
        if (res.data) {
          this.vendors = res.data;
          this.cdr.markForCheck();
        }
      },
      error: () => {
        this.vendors = [];
      }
    });

    this.productService.getActiveProducts().subscribe({
      next: res => {
        this.loading = false;
        if (res.data) {
          this.products = res.data;
          this.applyFilters();
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  selectCategory(categoryId: number | null): void {
    this.selectedCategoryId = categoryId;
    this.showOilsOnly = false;
    this.applyFilters();
  }

  toggleOilsOnly(): void {
    this.showOilsOnly = true;
    this.selectedCategoryId = null;
    this.applyFilters();
  }

  selectViscosity(visc: string): void {
    this.selectedViscosity = visc;
    this.applyFilters();
  }

  onSearchInput(): void {
    this.applyFilters();
  }

  executeSearch(): void {
    this.applyFilters();
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.selectedCategoryId = null;
    this.showOilsOnly = false;
    this.selectedViscosity = 'ALL';
    this.selectedVendorFilter = 'ALL';
    this.applyFilters();
  }

  applyFilters(): void {
    let result = [...this.products];

    if (this.selectedVendorFilter === 'HOUSE') {
      result = result.filter(p => p.vendorId == null);
    } else if (this.selectedVendorFilter !== 'ALL') {
      const vendorId = Number(this.selectedVendorFilter);
      result = result.filter(p => p.vendorId === vendorId);
    }

    if (this.showOilsOnly) {
      result = result.filter(p => p.isOil);
      if (this.selectedViscosity !== 'ALL') {
        result = result.filter(p => p.oilViscosity === this.selectedViscosity);
      }
    } else if (this.selectedCategoryId !== null) {
      result = result.filter(p => p.categoryId === this.selectedCategoryId);
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      result = result.filter(p =>
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.nameAr && p.nameAr.toLowerCase().includes(q)) ||
        (p.partNumber && p.partNumber.toLowerCase().includes(q)) ||
        (p.oemNumber && p.oemNumber.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.oilViscosity && p.oilViscosity.toLowerCase().includes(q))
      );
    }

    this.filteredProducts = result;
    this.cdr.markForCheck();
  }

  openProductDetail(product: Product): void {
    this.selectedProductForModal = product;
  }

  addToCart(product: Product, event: Event): void {
    event.stopPropagation();
    this.cartService.addToCart(product, 1);
    this.cartService.openCart();
  }

  getProductImage(product: Product): string {
    if (product.imageUrl && product.imageUrl.startsWith('data:image')) {
      return product.imageUrl;
    }
    return product.imageUrl || ImageHelper.getFallbackImage(product.partNumber || product.name, product.categoryName, product.isOil);
  }

  onImageError(event: Event, product: Product): void {
    const target = event.target as HTMLImageElement;
    if (target) {
      target.src = ImageHelper.getFallbackImage(product.partNumber || product.name, product.categoryName, product.isOil);
    }
  }
}
