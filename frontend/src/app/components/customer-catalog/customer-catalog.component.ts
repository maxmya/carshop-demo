import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { Category, Product } from '../../core/models/product.model';
import { ProductDetailModalComponent } from '../product-detail-modal/product-detail-modal.component';
import { ImageHelper } from '../../core/utils/image-fallback';

@Component({
  selector: 'app-customer-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductDetailModalComponent],
  template: `
    <div class="catalog-page">
      <!-- Hero Banner -->
      <section class="hero-section">
        <div class="container hero-inner">
          <div class="hero-badge">قطع غيار أصلية • زيوت معتمدة • خدمة صيانة</div>
          <h1 class="hero-title">متجر وورشة <span class="highlight">الأهرام للسيارات</span></h1>
          <p class="hero-description">
            جميع قطع الغيار وزيوت المحركات المستوردة مع توفير الصيانة الدورية وتنبيهات مواعيد تغيير الزيت، والدفع عند الاستلام كاش.
          </p>

          <!-- Search bar in hero -->
          <div class="hero-search-bar">
            <span class="search-icon">🔍</span>
            <input
              type="text"
              class="search-input"
              [(ngModel)]="searchQuery"
              (input)="onSearchChange()"
              placeholder="ابحث باسم القطعة، الماركة (تويوتا، هيونداي، بريمبو)، رقم القطعة (Part No)..."
            />
            <button class="btn btn-primary" (click)="applyFilters()">بحث</button>
          </div>
        </div>
      </section>

      <!-- Main Catalog Content -->
      <div class="container catalog-body">
        <!-- Category Pills -->
        <div class="category-tabs">
          <button
            type="button"
            class="cat-tab"
            [class.active]="selectedCategoryId === null"
            (click)="selectCategory(null)"
          >
            جميع القطع والزيوت ({{ products.length }})
          </button>
          <button
            type="button"
            class="cat-tab"
            *ngFor="let cat of categories"
            [class.active]="selectedCategoryId === cat.id"
            (click)="selectCategory(cat.id)"
          >
            {{ cat.nameAr || cat.name }}
          </button>
        </div>

        <!-- Oil Viscosity Filter Tabs (If looking at oils or all) -->
        <div class="oil-tabs-container">
          <span class="oil-tabs-label">درجة لزوجة الزيت (Viscosity):</span>
          <div class="oil-tabs">
            <button
              type="button"
              class="oil-tab"
              [class.active]="selectedViscosity === null"
              (click)="selectViscosity(null)"
            >
              الكل
            </button>
            <button
              type="button"
              class="oil-tab"
              *ngFor="let visc of oilViscosities"
              [class.active]="selectedViscosity === visc"
              (click)="selectViscosity(visc)"
            >
              {{ visc }}
            </button>
          </div>
        </div>

        <!-- Filter & Sorting Bar -->
        <div class="filter-bar">
          <div class="results-count">
            المعروض: <strong>{{ filteredProducts.length }}</strong> منتج
          </div>

          <div class="filter-controls">
            <label class="sort-label">ترتيب حسب:</label>
            <select class="form-control sort-select" [(ngModel)]="sortBy" (change)="applySort()">
              <option value="featured">الأبرز أولاً</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
              <option value="name">الاسم أبجدياً</option>
              <option value="stock">الكمية المتوفرة</option>
            </select>
          </div>
        </div>

        <!-- Empty State -->
        <div class="empty-state card" *ngIf="!loading && filteredProducts.length === 0">
          <div class="empty-emoji">⚙️</div>
          <h3>لا توجد منتجات مطابقة للبحث</h3>
          <p>جرّب البحث برقم القطعة أو إزالة الفلاتر المحددة.</p>
          <button class="btn btn-secondary" (click)="resetFilters()">إعادة ضبط البحث</button>
        </div>

        <!-- Product Cards Grid -->
        <div class="product-grid" *ngIf="filteredProducts.length > 0">
          <div class="card product-card" *ngFor="let product of filteredProducts">
            <div class="card-media" (click)="viewProduct(product)">
              <img
                [src]="getImageUrl(product)"
                [alt]="product.nameAr || product.name"
                class="product-img"
                (error)="onImageError($event, product)"
                loading="eager"
              />
              <div class="card-badges">
                <span class="badge badge-gold" *ngIf="product.isOil">زيت محرك</span>
                <span class="badge badge-blue" *ngIf="product.categoryNameAr || product.categoryName">
                  {{ product.categoryNameAr || product.categoryName }}
                </span>
              </div>
            </div>

            <div class="card-content">
              <div class="card-brand-row">
                <span class="card-brand">{{ product.brand || 'قطع أصلية' }}</span>
                <span class="card-partno" *ngIf="product.partNumber">#{{ product.partNumber }}</span>
              </div>

              <h3 class="card-title" (click)="viewProduct(product)">
                {{ product.nameAr || product.name }}
              </h3>

              <div class="oil-spec-badge" *ngIf="product.isOil && (product.oilViscosity || product.oilPackageSize)">
                <span *ngIf="product.oilViscosity">{{ product.oilViscosity }}</span>
                <span *ngIf="product.oilPackageSize"> • {{ product.oilPackageSize }}</span>
              </div>

              <p class="card-desc">{{ product.description || 'قطعة غيار معتمدة ذات جودة عالية.' }}</p>

              <div class="card-footer">
                <div class="card-price-box">
                  <div class="price-tag">
                    <span>{{ product.price | number:'1.2-2' }}</span>
                    <span class="price-currency">ج.م</span>
                  </div>
                  <span class="card-stock" [class.in-stock]="product.stockQuantity > 0" [class.out-stock]="product.stockQuantity === 0">
                    {{ product.stockQuantity > 0 ? ('متوفر (' + product.stockQuantity + ')') : 'نفذت الكمية' }}
                  </span>
                </div>

                <div class="card-actions">
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    (click)="viewProduct(product)"
                    title="تفاصيل القطعة"
                  >
                    تفاصيل
                  </button>

                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    [disabled]="product.stockQuantity === 0"
                    (click)="addToCart(product)"
                  >
                    إضافة للسلة
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Detail Modal -->
      <app-product-detail-modal
        *ngIf="selectedProduct"
        [product]="selectedProduct"
        (closeDialog)="selectedProduct = null"
      ></app-product-detail-modal>
    </div>
  `,
  styles: [`
    .catalog-page {
      padding-bottom: 3rem;
    }

    .hero-section {
      background: radial-gradient(circle at 50% 20%, #1e293b 0%, var(--bg-primary) 80%);
      border-bottom: 1px solid var(--border-subtle);
      padding: 3rem 0 2rem;
      text-align: center;
    }

    .hero-inner {
      max-width: 760px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .hero-badge {
      font-size: 0.8rem;
      font-weight: 800;
      color: var(--accent-gold);
      background: var(--accent-gold-subtle);
      border: 1px solid rgba(245, 158, 11, 0.3);
      padding: 0.35rem 1rem;
      border-radius: var(--radius-full);
      margin-bottom: 1rem;
    }

    .hero-title {
      font-size: 2.2rem;
      font-weight: 900;
      color: #fff;
      margin-bottom: 0.75rem;
    }

    .highlight {
      color: var(--accent-gold);
    }

    .hero-description {
      color: var(--text-secondary);
      font-size: 1.05rem;
      line-height: 1.6;
      margin-bottom: 1.75rem;
    }

    .hero-search-bar {
      display: flex;
      align-items: center;
      background-color: var(--bg-secondary);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-lg);
      padding: 0.35rem 0.5rem 0.35rem 1rem;
      gap: 0.75rem;
      width: 100%;
      box-shadow: var(--shadow-md);
    }

    .hero-search-bar:focus-within {
      border-color: var(--accent-gold);
    }

    .search-icon {
      font-size: 1.1rem;
    }

    .search-input {
      flex: 1;
      background: transparent;
      border: none;
      color: #fff;
      font-size: 1rem;
      outline: none;
    }

    .catalog-body {
      padding-top: 2rem;
    }

    .category-tabs {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid var(--border-subtle);
      margin-bottom: 1rem;
    }

    .cat-tab {
      background-color: var(--bg-secondary);
      border: 1px solid var(--border-subtle);
      color: var(--text-secondary);
      padding: 0.5rem 1rem;
      border-radius: var(--radius-md);
      font-size: 0.9rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      transition: all var(--transition-fast);
    }

    .cat-tab:hover {
      color: #fff;
      border-color: var(--accent-gold);
    }

    .cat-tab.active {
      background-color: var(--accent-gold);
      color: #000;
      border-color: var(--accent-gold);
    }

    .oil-tabs-container {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
      background: var(--bg-secondary);
      padding: 0.6rem 1rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-subtle);
      flex-wrap: wrap;
    }

    .oil-tabs-label {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--accent-gold);
    }

    .oil-tabs {
      display: flex;
      gap: 0.35rem;
      flex-wrap: wrap;
    }

    .oil-tab {
      background: var(--bg-tertiary);
      border: 1px solid var(--border-subtle);
      color: var(--text-secondary);
      padding: 0.25rem 0.65rem;
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
    }

    .oil-tab.active {
      background: var(--accent-blue);
      color: #000;
      border-color: var(--accent-blue);
    }

    .filter-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1.5rem;
    }

    .results-count {
      color: var(--text-secondary);
      font-size: 0.9rem;
    }

    .filter-controls {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .sort-label {
      font-size: 0.85rem;
      color: var(--text-muted);
    }

    .sort-select {
      width: auto;
      padding: 0.35rem 0.75rem;
    }

    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .product-card {
      display: flex;
      flex-direction: column;
      padding: 0;
      overflow: hidden;
    }

    .card-media {
      position: relative;
      background-color: #0b1118;
      height: 180px;
      cursor: pointer;
      overflow: hidden;
    }

    .product-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
      display: block;
    }

    .product-card:hover .product-img {
      transform: scale(1.03);
    }

    .card-badges {
      position: absolute;
      top: 0.6rem;
      right: 0.6rem;
      display: flex;
      gap: 0.4rem;
    }

    .card-content {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .card-brand-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.35rem;
    }

    .card-brand {
      font-size: 0.75rem;
      font-weight: 800;
      color: var(--accent-gold);
    }

    .card-partno {
      font-size: 0.75rem;
      font-family: var(--font-mono);
      color: var(--text-muted);
    }

    .card-title {
      font-size: 1.05rem;
      font-weight: 800;
      color: #fff;
      margin-bottom: 0.4rem;
      cursor: pointer;
    }

    .card-title:hover {
      color: var(--accent-gold);
    }

    .oil-spec-badge {
      display: inline-block;
      background: var(--accent-blue-subtle);
      color: var(--accent-blue);
      border: 1px solid rgba(56, 189, 248, 0.3);
      padding: 0.15rem 0.5rem;
      border-radius: var(--radius-sm);
      font-size: 0.75rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      width: fit-content;
    }

    .card-desc {
      color: var(--text-secondary);
      font-size: 0.85rem;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      margin-bottom: 1rem;
    }

    .card-footer {
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid var(--border-subtle);
      padding-top: 0.85rem;
    }

    .card-price-box {
      display: flex;
      flex-direction: column;
    }

    .card-stock {
      font-size: 0.75rem;
      font-weight: 700;
    }

    .card-stock.in-stock {
      color: var(--status-success);
    }

    .card-stock.out-stock {
      color: var(--status-danger);
    }

    .card-actions {
      display: flex;
      gap: 0.4rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem 1.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }

    .empty-emoji {
      font-size: 3rem;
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

  oilViscosities = ['0W-20', '5W-30', '5W-40', '10W-40', '15W-40', '20W-50'];

  selectedCategoryId: number | null = null;
  selectedViscosity: string | null = null;
  searchQuery = '';
  sortBy = 'featured';
  loading = false;

  selectedProduct: Product | null = null;

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.productService.getActiveCategories().subscribe({
      next: res => {
        if (res.data) {
          this.categories = res.data;
          this.cdr.markForCheck();
        }
      }
    });
  }

  loadProducts(): void {
    this.loading = true;
    this.productService.getActiveProducts().subscribe({
      next: res => {
        this.loading = false;
        if (res.data) {
          this.products = res.data;
          this.applyFilters();
          this.cdr.markForCheck();
        }
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  selectCategory(categoryId: number | null): void {
    this.selectedCategoryId = categoryId;
    this.applyFilters();
  }

  selectViscosity(visc: string | null): void {
    this.selectedViscosity = visc;
    this.applyFilters();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let result = [...this.products];

    if (this.selectedCategoryId !== null) {
      result = result.filter(p => p.categoryId === this.selectedCategoryId);
    }

    if (this.selectedViscosity !== null) {
      result = result.filter(p => p.oilViscosity === this.selectedViscosity);
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      result = result.filter(p =>
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.nameAr && p.nameAr.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.partNumber && p.partNumber.toLowerCase().includes(q)) ||
        (p.oemNumber && p.oemNumber.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    }

    this.filteredProducts = result;
    this.applySort();
  }

  applySort(): void {
    if (this.sortBy === 'price-asc') {
      this.filteredProducts.sort((a, b) => a.price - b.price);
    } else if (this.sortBy === 'price-desc') {
      this.filteredProducts.sort((a, b) => b.price - a.price);
    } else if (this.sortBy === 'name') {
      this.filteredProducts.sort((a, b) => (a.nameAr || a.name).localeCompare(b.nameAr || b.name));
    } else if (this.sortBy === 'stock') {
      this.filteredProducts.sort((a, b) => b.stockQuantity - a.stockQuantity);
    } else if (this.sortBy === 'featured') {
      this.filteredProducts.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }
  }

  resetFilters(): void {
    this.selectedCategoryId = null;
    this.selectedViscosity = null;
    this.searchQuery = '';
    this.sortBy = 'featured';
    this.applyFilters();
  }

  viewProduct(product: Product): void {
    this.selectedProduct = product;
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product, 1);
  }

  getImageUrl(product: Product): string {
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
