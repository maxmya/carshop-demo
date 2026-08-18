import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Product } from '../../core/models/product.model';
import { CartService } from '../../core/services/cart.service';
import { ImageHelper } from '../../core/utils/image-fallback';

@Component({
  selector: 'app-product-detail-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-backdrop" (click)="close()">
      <div class="modal-content product-modal" (click)="$event.stopPropagation()">
        <button class="modal-close-btn" (click)="close()">✕</button>

        <div class="modal-grid" *ngIf="product">
          <!-- Image Section -->
          <div class="modal-media">
            <img
              [src]="getImageUrl(product)"
              [alt]="product.name"
              class="product-img"
              (error)="onImageError($event, product)"
            />
            <div class="product-badges">
              <span class="badge badge-blue" *ngIf="product.categoryName">{{ product.categoryName }}</span>
              <span class="badge badge-amber" *ngIf="product.featured">Featured Spec</span>
            </div>
          </div>

          <!-- Info Section -->
          <div class="modal-body">
            <div class="product-header">
              <div class="brand-year">
                <span class="brand-name">{{ product.brand }}</span>
                <span class="year-name" *ngIf="product.modelYear">{{ product.modelYear }}</span>
              </div>
              <h2 class="product-title">{{ product.name }}</h2>
              <div class="sku-tag">SKU: {{ product.sku }}</div>
            </div>

            <div class="price-stock-box">
              <div class="price-val">\${{ product.price | number:'1.2-2' }}</div>
              <div class="stock-status" [class.in-stock]="product.stockQuantity > 0" [class.out-stock]="product.stockQuantity === 0">
                <span class="stock-dot"></span>
                {{ product.stockQuantity > 0 ? (product.stockQuantity + ' Units In Stock') : 'Out of Stock' }}
              </div>
            </div>

            <div class="description-box" *ngIf="product.description">
              <h4 class="section-heading">Overview</h4>
              <p class="description-text">{{ product.description }}</p>
            </div>

            <!-- Technical Specifications -->
            <div class="specs-box" *ngIf="product.specifications">
              <h4 class="section-heading">Technical Specifications</h4>
              <div class="specs-list">
                <div class="spec-pill" *ngFor="let spec of parseSpecs(product.specifications)">
                  {{ spec }}
                </div>
              </div>
            </div>

            <!-- Action controls -->
            <div class="modal-actions">
              <div class="qty-selector" *ngIf="product.stockQuantity > 0">
                <button type="button" class="qty-btn" (click)="decreaseQty()" [disabled]="quantity <= 1">-</button>
                <span class="qty-number">{{ quantity }}</span>
                <button type="button" class="qty-btn" (click)="increaseQty()" [disabled]="quantity >= product.stockQuantity">+</button>
              </div>

              <button
                type="button"
                class="btn btn-primary btn-lg add-cart-btn"
                [disabled]="product.stockQuantity === 0"
                (click)="addToCart()"
              >
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="9" cy="21" r="1"></circle>
                  <circle cx="20" cy="21" r="1"></circle>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                {{ product.stockQuantity > 0 ? 'Add to Cart (' + (product.price * quantity | number:'1.2-2') + ' USD)' : 'Item Out of Stock' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .product-modal {
      max-width: 840px;
      padding: 0;
      position: relative;
      background-color: var(--bg-surface);
      border: 1px solid var(--border-subtle);
    }

    .modal-close-btn {
      position: absolute;
      top: 1rem;
      right: 1rem;
      background: rgba(12, 15, 23, 0.7);
      border: 1px solid var(--border-subtle);
      color: var(--text-main);
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 10;
      font-size: 0.9rem;
      transition: background-color var(--transition-fast);
    }

    .modal-close-btn:hover {
      background: var(--accent-rose);
    }

    .modal-grid {
      display: grid;
      grid-template-columns: 1fr 1.2fr;
    }

    .modal-media {
      position: relative;
      background-color: #080b12;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 380px;
    }

    .product-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .product-badges {
      position: absolute;
      top: 1rem;
      left: 1rem;
      display: flex;
      gap: 0.5rem;
    }

    .modal-body {
      padding: var(--space-xl);
      display: flex;
      flex-direction: column;
      gap: var(--space-md);
    }

    .brand-year {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--accent-cyan);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .product-title {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--text-main);
      margin-top: 0.2rem;
      line-height: 1.2;
    }

    .sku-tag {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--text-dim);
      margin-top: 0.2rem;
    }

    .price-stock-box {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.8rem 1rem;
      background-color: var(--bg-surface-elevated);
      border-radius: var(--radius-md);
      border: 1px solid var(--border-subtle);
    }

    .price-val {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--text-main);
    }

    .stock-status {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .stock-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .stock-status.in-stock {
      color: var(--accent-emerald);
    }

    .stock-status.in-stock .stock-dot {
      background-color: var(--accent-emerald);
    }

    .stock-status.out-stock {
      color: var(--accent-rose);
    }

    .stock-status.out-stock .stock-dot {
      background-color: var(--accent-rose);
    }

    .section-heading {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.4rem;
    }

    .description-text {
      color: var(--text-muted);
      font-size: 0.9rem;
      line-height: 1.6;
    }

    .specs-list {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }

    .spec-pill {
      background-color: var(--bg-surface-elevated);
      border: 1px solid var(--border-subtle);
      padding: 0.3rem 0.6rem;
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      color: var(--text-main);
    }

    .modal-actions {
      display: flex;
      align-items: center;
      gap: var(--space-md);
      margin-top: auto;
      padding-top: var(--space-md);
    }

    .qty-selector {
      display: flex;
      align-items: center;
      background-color: var(--bg-surface-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
    }

    .qty-btn {
      background: transparent;
      border: none;
      color: var(--text-main);
      width: 36px;
      height: 42px;
      cursor: pointer;
      font-size: 1.1rem;
      font-weight: 700;
      transition: background-color var(--transition-fast);
    }

    .qty-btn:hover:not(:disabled) {
      background-color: rgba(255, 255, 255, 0.05);
    }

    .qty-btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .qty-number {
      padding: 0 0.8rem;
      font-weight: 700;
      font-size: 0.95rem;
    }

    .add-cart-btn {
      flex: 1;
    }

    .icon {
      width: 18px;
      height: 18px;
    }

    @media (max-width: 768px) {
      .modal-grid {
        grid-template-columns: 1fr;
      }
      .modal-media {
        min-height: 220px;
      }
      .modal-body {
        padding: var(--space-md);
      }
    }
  `]
})
export class ProductDetailModalComponent {
  @Input() product: Product | null = null;
  @Output() closeDialog = new EventEmitter<void>();

  cartService = inject(CartService);
  quantity = 1;

  close(): void {
    this.closeDialog.emit();
  }

  increaseQty(): void {
    if (this.product && this.quantity < this.product.stockQuantity) {
      this.quantity++;
    }
  }

  decreaseQty(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {
    if (this.product && this.product.stockQuantity > 0) {
      this.cartService.addToCart(this.product, this.quantity);
      this.close();
    }
  }

  parseSpecs(specifications: string): string[] {
    if (!specifications) return [];
    return specifications.split('|').map(s => s.trim()).filter(s => s.length > 0);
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
}
