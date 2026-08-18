import { Component, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { Category, Product } from '../../core/models/product.model';
import { ProductDetailModalComponent } from '../product-detail-modal/product-detail-modal.component';

@Component({
  selector: 'app-customer-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductDetailModalComponent],
  template: `
    <div class="catalog-page">
      <!-- Hero Banner -->
      <section class="hero-section">
        <div class="container hero-inner">
          <div class="hero-content">
            <span class="hero-tag">PREMIUM AUTOMOTIVE CATALOG</span>
            <h1 class="hero-title">Engineered For <span class="highlight">Peak Performance</span></h1>
            <p class="hero-description">
              Browse exotic vehicles, track-tested performance components, monobloc forged wheels, and specialized motorsport parts.
            </p>

            <!-- Search input in hero -->
            <div class="hero-search-bar">
              <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                class="search-input"
                [(ngModel)]="searchQuery"
                (input)="onSearchChange()"
                placeholder="Search by vehicle model, brand (Porsche, BMW, Brembo), or part SKU..."
              />
              <button class="btn btn-primary" (click)="loadProducts()">Search</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Main Catalog Content -->
      <div class="container catalog-body">
        <!-- Category Navigation Bar -->
        <div class="category-tabs">
          <button
            type="button"
            class="cat-tab"
            [class.active]="selectedCategoryId === null"
            (click)="selectCategory(null)"
          >
            All Products ({{ products.length }})
          </button>
          <button
            type="button"
            class="cat-tab"
            *ngFor="let cat of categories"
            [class.active]="selectedCategoryId === cat.id"
            (click)="selectCategory(cat.id)"
          >
            {{ cat.name }}
          </button>
        </div>

        <!-- Filter & Sorting Bar -->
        <div class="filter-bar">
          <div class="results-count">
            Showing <strong>{{ filteredProducts.length }}</strong> products
          </div>

          <div class="filter-controls">
            <label class="sort-label">Sort By:</label>
            <select class="form-select sort-select" [(ngModel)]="sortBy" (change)="applySort()">
              <option value="featured">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Name (A-Z)</option>
              <option value="stock">Stock Available</option>
            </select>
          </div>
        </div>

        <!-- Loading State -->
        <div class="loading-state" *ngIf="loading">
          <div class="spinner"></div>
          <p>Loading catalog inventory...</p>
        </div>

        <!-- Empty State -->
        <div class="empty-state" *ngIf="!loading && filteredProducts.length === 0">
          <div class="empty-emoji">🔍</div>
          <h3>No products found</h3>
          <p>Try refining your search keyword or clearing category filters.</p>
          <button class="btn btn-secondary" (click)="resetFilters()">Reset Filters</button>
        </div>

        <!-- Product Cards Grid -->
        <div class="product-grid" *ngIf="!loading && filteredProducts.length > 0">
          <div class="card product-card" *ngFor="let product of filteredProducts">
            <div class="card-media" (click)="viewProduct(product)">
              <img [src]="product.imageUrl || defaultImage" [alt]="product.name" class="product-img" />
              <div class="card-badges">
                <span class="badge badge-blue" *ngIf="product.categoryName">{{ product.categoryName }}</span>
                <span class="badge badge-amber" *ngIf="product.featured">Featured</span>
              </div>
            </div>

            <div class="card-content">
              <div class="card-brand-row">
                <span class="card-brand">{{ product.brand }}</span>
                <span class="card-year" *ngIf="product.modelYear">{{ product.modelYear }}</span>
              </div>

              <h3 class="card-title" (click)="viewProduct(product)">{{ product.name }}</h3>

              <p class="card-desc">{{ product.description || 'Precision engineered automotive product.' }}</p>

              <div class="card-specs-preview" *ngIf="product.specifications">
                <span class="spec-text">{{ getFirstSpec(product.specifications) }}</span>
              </div>

              <div class="card-footer">
                <div class="card-price-box">
                  <span class="card-price">\${{ product.price | number:'1.2-2' }}</span>
                  <span class="card-stock" [class.in-stock]="product.stockQuantity > 0" [class.out-stock]="product.stockQuantity === 0">
                    {{ product.stockQuantity > 0 ? (product.stockQuantity + ' in stock') : 'Out of stock' }}
                  </span>
                </div>

                <div class="card-actions">
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    (click)="viewProduct(product)"
                    title="View Full Details"
                  >
                    Specs
                  </button>

                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    [disabled]="product.stockQuantity === 0"
                    (click)="addToCart(product)"
                  >
                    Add to Cart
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
      padding-bottom: var(--space-2xl);
    }

    /* Hero */
    .hero-section {
      background: radial-gradient(circle at 50% 20%, #172033 0%, var(--bg-app) 75%);
      border-bottom: 1px solid var(--border-subtle);
      padding: var(--space-2xl) 0 var(--space-xl);
    }

    .hero-inner {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .hero-content {
      max-width: 720px;
    }

    .hero-tag {
      font-size: 0.75rem;
      font-weight: 800;
      letter-spacing: 0.15em;
      color: var(--accent-cyan);
      background: rgba(6, 182, 212, 0.1);
      border: 1px solid rgba(6, 182, 212, 0.2);
      padding: 0.3rem 0.8rem;
      border-radius: var(--radius-full);
      display: inline-block;
      margin-bottom: var(--space-md);
    }

    .hero-title {
      font-size: 2.5rem;
      font-weight: 900;
      line-height: 1.15;
      letter-spacing: -0.03em;
      margin-bottom: var(--space-md);
      color: var(--text-main);
    }

    .highlight {
      color: var(--accent-cyan);
    }

    .hero-description {
      color: var(--text-muted);
      font-size: 1rem;
      line-height: 1.6;
      margin-bottom: var(--space-xl);
    }

    .hero-search-bar {
      display: flex;
      align-items: center;
      background-color: var(--bg-surface-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: 0.35rem 0.5rem 0.35rem 1rem;
      gap: 0.75rem;
      box-shadow: var(--shadow-lg);
      transition: border-color var(--transition-fast);
    }

    .hero-search-bar:focus-within {
      border-color: var(--accent-cyan);
    }

    .search-icon {
      width: 18px;
      height: 18px;
      color: var(--text-dim);
    }

    .search-input {
      flex: 1;
      background: transparent;
      border: none;
      color: var(--text-main);
      font-size: 0.95rem;
      outline: none;
      font-family: inherit;
    }

    /* Body */
    .catalog-body {
      padding-top: var(--space-xl);
    }

    .category-tabs {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid var(--border-subtle);
      margin-bottom: var(--space-lg);
    }

    .cat-tab {
      background-color: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      color: var(--text-muted);
      padding: 0.5rem 1rem;
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: all var(--transition-fast);
    }

    .cat-tab:hover {
      color: var(--text-main);
      border-color: #3b486a;
    }

    .cat-tab.active {
      background-color: var(--accent-primary);
      color: #ffffff;
      border-color: var(--accent-primary);
    }

    .filter-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-lg);
    }

    .results-count {
      color: var(--text-muted);
      font-size: 0.85rem;
    }

    .results-count strong {
      color: var(--text-main);
    }

    .filter-controls {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .sort-label {
      font-size: 0.85rem;
      color: var(--text-dim);
    }

    .sort-select {
      width: auto;
      padding: 0.4rem 0.8rem;
      font-size: 0.85rem;
    }

    /* Grid */
    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: var(--space-lg);
    }

    .product-card {
      display: flex;
      flex-direction: column;
      cursor: default;
    }

    .card-media {
      position: relative;
      background-color: #080b12;
      height: 190px;
      cursor: pointer;
      overflow: hidden;
    }

    .product-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.4s ease;
    }

    .product-card:hover .product-img {
      transform: scale(1.04);
    }

    .card-badges {
      position: absolute;
      top: 0.6rem;
      left: 0.6rem;
      display: flex;
      gap: 0.4rem;
    }

    .card-content {
      padding: var(--space-md);
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .card-brand-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.25rem;
    }

    .card-brand {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--accent-cyan);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .card-year {
      font-size: 0.75rem;
      color: var(--text-dim);
      font-weight: 600;
    }

    .card-title {
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 0.4rem;
      cursor: pointer;
      line-height: 1.25;
    }

    .card-title:hover {
      color: var(--accent-cyan);
    }

    .card-desc {
      color: var(--text-muted);
      font-size: 0.8rem;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      margin-bottom: 0.6rem;
    }

    .card-specs-preview {
      background-color: var(--bg-surface-elevated);
      padding: 0.3rem 0.5rem;
      border-radius: var(--radius-sm);
      margin-bottom: var(--space-md);
    }

    .spec-text {
      font-size: 0.75rem;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      display: block;
    }

    .card-footer {
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid var(--border-subtle);
      padding-top: 0.75rem;
    }

    .card-price-box {
      display: flex;
      flex-direction: column;
    }

    .card-price {
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--text-main);
    }

    .card-stock {
      font-size: 0.7rem;
      font-weight: 600;
    }

    .card-stock.in-stock {
      color: var(--accent-emerald);
    }

    .card-stock.out-stock {
      color: var(--accent-rose);
    }

    .card-actions {
      display: flex;
      gap: 0.4rem;
    }

    /* States */
    .loading-state, .empty-state {
      text-align: center;
      padding: var(--space-2xl) 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-md);
    }

    .spinner {
      width: 36px;
      height: 36px;
      border: 3px solid var(--border-subtle);
      border-top-color: var(--accent-cyan);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .empty-emoji {
      font-size: 2.5rem;
    }
  `]
})
export class CustomerCatalogComponent implements OnInit {
  productService = inject(ProductService);
  cartService = inject(CartService);

  products: Product[] = [];
  categories: Category[] = [];
  filteredProducts: Product[] = [];

  selectedCategoryId: number | null = null;
  searchQuery = '';
  sortBy = 'featured';
  loading = false;

  selectedProduct: Product | null = null;
  defaultImage = 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80';

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.categories = res.data;
        }
      },
      error: () => {
        // Fallback categories if backend cold start
        this.categories = [
          { id: 1, name: 'Vehicles' },
          { id: 2, name: 'Performance Parts' },
          { id: 3, name: 'Wheels & Tires' },
          { id: 4, name: 'Interior & Electronics' },
          { id: 5, name: 'Maintenance & Fluids' }
        ];
      }
    });
  }

  loadProducts(): void {
    this.loading = true;
    this.productService.getAllProducts().subscribe({
      next: res => {
        this.loading = false;
        if (res.success && res.data) {
          this.products = res.data;
          this.applyFilters();
        }
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  selectCategory(categoryId: number | null): void {
    this.selectedCategoryId = categoryId;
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

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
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
      this.filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
    } else if (this.sortBy === 'stock') {
      this.filteredProducts.sort((a, b) => b.stockQuantity - a.stockQuantity);
    } else if (this.sortBy === 'featured') {
      this.filteredProducts.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }
  }

  resetFilters(): void {
    this.selectedCategoryId = null;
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

  getFirstSpec(specs: string): string {
    if (!specs) return '';
    return specs.split('|')[0].trim();
  }
}
