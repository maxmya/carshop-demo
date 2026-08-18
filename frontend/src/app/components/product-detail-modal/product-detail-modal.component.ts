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
              [alt]="product.nameAr || product.name"
              class="product-img"
              (error)="onImageError($event, product)"
            />
            <div class="product-badges">
              <span class="badge badge-gold" *ngIf="product.isOil">زيت محرك</span>
              <span class="badge badge-blue" *ngIf="product.categoryNameAr || product.categoryName">
                {{ product.categoryNameAr || product.categoryName }}
              </span>
            </div>
          </div>

          <!-- Info Section -->
          <div class="modal-body">
            <div class="product-header">
              <div class="brand-row">
                <span class="brand-name">{{ product.brand || 'قطع أصلية' }}</span>
                <span class="part-number" *ngIf="product.partNumber">رقم القطعة: {{ product.partNumber }}</span>
              </div>
              <h2 class="product-title">{{ product.nameAr || product.name }}</h2>
              <div class="oem-tag" *ngIf="product.oemNumber">رقم OEM القياسي: {{ product.oemNumber }}</div>
            </div>

            <!-- Oil Specifications if applicable -->
            <div class="oil-details-box" *ngIf="product.isOil && (product.oilViscosity || product.oilPackageSize)">
              <div class="oil-spec-item" *ngIf="product.oilViscosity">
                <span class="spec-lbl">درجة اللزوجة:</span>
                <span class="spec-val">{{ product.oilViscosity }}</span>
              </div>
              <div class="oil-spec-item" *ngIf="product.oilPackageSize">
                <span class="spec-lbl">حجم العبوة:</span>
                <span class="spec-val">{{ product.oilPackageSize }}</span>
              </div>
            </div>

            <div class="price-stock-box">
              <div class="price-val price-tag">
                <span>{{ product.price | number:'1.2-2' }}</span>
                <span class="price-currency">ج.م</span>
              </div>
              <div class="stock-status" [class.in-stock]="product.stockQuantity > 0" [class.out-stock]="product.stockQuantity === 0">
                {{ product.stockQuantity > 0 ? ('متوفر بالمخزن (' + product.stockQuantity + ' قطعة)') : 'غير متوفر حالياً' }}
              </div>
            </div>

            <div class="description-box" *ngIf="product.description">
              <h4 class="section-heading">الوصف والمواصفات</h4>
              <p class="description-text">{{ product.description }}</p>
            </div>

            <!-- Technical Specifications -->
            <div class="specs-box" *ngIf="product.specifications">
              <h4 class="section-heading">التفاصيل الفنية</h4>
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
                {{ product.stockQuantity > 0 ? ('إضافة للسلة (' + (product.price * quantity | number:'1.2-2') + ' ج.م)') : 'القطعة غير متوفرة' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .product-modal {
      max-width: 800px;
      padding: 0;
      position: relative;
      background-color: var(--bg-secondary);
      border: 1px solid var(--border-strong);
      overflow: hidden;
      border-radius: var(--radius-lg);
    }

    .modal-close-btn {
      position: absolute;
      top: 1rem;
      left: 1rem;
      background: rgba(0, 0, 0, 0.6);
      border: 1px solid var(--border-subtle);
      color: #fff;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 10;
      font-size: 0.9rem;
    }

    .modal-close-btn:hover {
      background: var(--status-danger);
    }

    .modal-grid {
      display: grid;
      grid-template-columns: 1fr 1.2fr;
    }

    .modal-media {
      position: relative;
      background-color: #0b1118;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 360px;
    }

    .product-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .product-badges {
      position: absolute;
      top: 1rem;
      right: 1rem;
      display: flex;
      gap: 0.5rem;
    }

    .modal-body {
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .brand-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--accent-gold);
    }

    .part-number {
      font-family: var(--font-mono);
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .product-title {
      font-size: 1.4rem;
      font-weight: 800;
      color: #fff;
      margin-top: 0.25rem;
      line-height: 1.3;
    }

    .oem-tag {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--accent-blue);
      margin-top: 0.25rem;
    }

    .oil-details-box {
      display: flex;
      gap: 1rem;
      background: var(--bg-tertiary);
      padding: 0.6rem 1rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-subtle);
    }

    .oil-spec-item {
      display: flex;
      gap: 0.4rem;
      font-size: 0.85rem;
    }

    .spec-lbl {
      color: var(--text-muted);
    }

    .spec-val {
      color: var(--accent-blue);
      font-weight: 700;
    }

    .price-stock-box {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.75rem 1rem;
      background-color: var(--bg-tertiary);
      border-radius: var(--radius-md);
      border: 1px solid var(--border-subtle);
    }

    .stock-status {
      font-size: 0.85rem;
      font-weight: 700;
    }

    .stock-status.in-stock {
      color: var(--status-success);
    }

    .stock-status.out-stock {
      color: var(--status-danger);
    }

    .section-heading {
      font-size: 0.85rem;
      font-weight: 800;
      color: var(--text-secondary);
      margin-bottom: 0.35rem;
    }

    .description-text {
      color: var(--text-secondary);
      font-size: 0.9rem;
      line-height: 1.5;
    }

    .specs-list {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }

    .spec-pill {
      background-color: var(--bg-tertiary);
      border: 1px solid var(--border-subtle);
      padding: 0.25rem 0.6rem;
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      color: var(--text-primary);
    }

    .modal-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-top: auto;
      padding-top: 0.75rem;
    }

    .qty-selector {
      display: flex;
      align-items: center;
      background-color: var(--bg-tertiary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
    }

    .qty-btn {
      background: transparent;
      border: none;
      color: #fff;
      width: 36px;
      height: 40px;
      cursor: pointer;
      font-size: 1.1rem;
      font-weight: 700;
    }

    .qty-btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .qty-number {
      padding: 0 0.75rem;
      font-weight: 800;
      font-size: 0.95rem;
    }

    .add-cart-btn {
      flex: 1;
    }

    @media (max-width: 768px) {
      .modal-grid {
        grid-template-columns: 1fr;
      }
      .modal-media {
        min-height: 200px;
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
    return product.imageUrl || ImageHelper.getFallbackImage(product.partNumber || product.name, product.categoryName, product.isOil);
  }

  onImageError(event: Event, product: Product): void {
    const target = event.target as HTMLImageElement;
    if (target) {
      target.src = ImageHelper.getFallbackImage(product.partNumber || product.name, product.categoryName, product.isOil);
    }
  }
}
