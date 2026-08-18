import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { CartItem } from '../../core/models/cart.model';
import { ImageHelper } from '../../core/utils/image-fallback';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="drawer-overlay" *ngIf="cartService.isOpen()" (click)="cartService.closeCart()">
      <aside class="cart-drawer" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="drawer-header">
          <div class="header-title">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            <h3>Your Order</h3>
            <span class="count-pill">({{ cartService.itemCount() }})</span>
          </div>
          <button class="close-btn" (click)="cartService.closeCart()">✕</button>
        </div>

        <!-- Items Container -->
        <div class="drawer-content">
          <div class="empty-state" *ngIf="cartService.items().length === 0">
            <div class="empty-icon">🏎️</div>
            <h4>Your cart is empty</h4>
            <p>Explore high performance vehicles and parts in our catalog.</p>
            <button class="btn btn-primary btn-sm" (click)="cartService.closeCart()">Browse Catalog</button>
          </div>

          <div class="cart-items-list" *ngIf="cartService.items().length > 0">
            <div class="cart-item-card" *ngFor="let item of cartService.items()">
              <img
                [src]="getItemImage(item)"
                [alt]="item.product.name"
                class="item-img"
                (error)="onImageError($event, item)"
              />
              <div class="item-details">
                <div class="item-brand">{{ item.product.brand }}</div>
                <h5 class="item-title">{{ item.product.name }}</h5>
                <div class="item-price">\${{ item.product.price | number:'1.2-2' }}</div>

                <div class="item-controls">
                  <div class="qty-pill">
                    <button class="qty-btn" (click)="cartService.updateQuantity(item.product.id, item.quantity - 1)">-</button>
                    <span class="qty-val">{{ item.quantity }}</span>
                    <button class="qty-btn" (click)="cartService.updateQuantity(item.product.id, item.quantity + 1)" [disabled]="item.quantity >= item.product.stockQuantity">+</button>
                  </div>
                  <button class="remove-btn" (click)="cartService.removeFromCart(item.product.id)">Remove</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="drawer-footer" *ngIf="cartService.items().length > 0">
          <div class="summary-row">
            <span>Subtotal</span>
            <span class="summary-val">\${{ cartService.subtotal() | number:'1.2-2' }}</span>
          </div>
          <div class="summary-row">
            <span>Estimated Shipping</span>
            <span class="summary-free">FREE</span>
          </div>
          <div class="summary-row total-row">
            <span>Total</span>
            <span class="total-val">\${{ cartService.subtotal() | number:'1.2-2' }}</span>
          </div>

          <button class="btn btn-accent btn-lg checkout-btn" (click)="checkout()">
            Proceed to Checkout
          </button>

          <button class="clear-btn" (click)="cartService.clearCart()">
            Clear Shopping Cart
          </button>
        </div>

        <!-- Order Success Modal Overlay -->
        <div class="order-success-overlay" *ngIf="orderSuccess">
          <div class="success-box">
            <div class="success-icon">✓</div>
            <h3>Order Placed Successfully!</h3>
            <p>Thank you for purchasing from Apex Carshop. Your simulated order has been registered.</p>
            <div class="order-total-badge">Total Paid: \${{ lastOrderTotal | number:'1.2-2' }}</div>
            <button class="btn btn-primary" (click)="closeSuccess()">Done</button>
          </div>
        </div>
      </aside>
    </div>
  `,
  styles: [`
    .drawer-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background-color: rgba(4, 7, 14, 0.7);
      backdrop-filter: blur(4px);
      z-index: 1100;
      display: flex;
      justify-content: flex-end;
    }

    .cart-drawer {
      width: 440px;
      max-width: 100vw;
      height: 100%;
      background-color: var(--bg-surface);
      border-left: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      box-shadow: var(--shadow-xl);
      animation: slideDrawer 0.25s ease-out;
      position: relative;
    }

    @keyframes slideDrawer {
      from { transform: translateX(100%); }
      to { transform: translateX(0); }
    }

    .drawer-header {
      padding: var(--space-lg);
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .header-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .header-title h3 {
      font-size: 1.15rem;
      font-weight: 700;
    }

    .count-pill {
      color: var(--accent-cyan);
      font-weight: 700;
    }

    .close-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-size: 1.1rem;
      cursor: pointer;
      padding: 4px;
      border-radius: var(--radius-sm);
    }

    .close-btn:hover {
      color: var(--text-main);
    }

    .drawer-content {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-lg);
    }

    .empty-state {
      text-align: center;
      padding: var(--space-2xl) 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-md);
    }

    .empty-icon {
      font-size: 3rem;
    }

    .empty-state h4 {
      font-size: 1.1rem;
      font-weight: 700;
    }

    .empty-state p {
      color: var(--text-muted);
      font-size: 0.85rem;
      max-width: 240px;
    }

    .cart-items-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-md);
    }

    .cart-item-card {
      display: flex;
      gap: var(--space-md);
      background-color: var(--bg-surface-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 0.75rem;
    }

    .item-img {
      width: 70px;
      height: 70px;
      object-fit: cover;
      border-radius: var(--radius-sm);
      background-color: #080b12;
    }

    .item-details {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .item-brand {
      font-size: 0.7rem;
      font-weight: 700;
      color: var(--accent-cyan);
      text-transform: uppercase;
    }

    .item-title {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-main);
      line-height: 1.2;
      margin: 2px 0 4px;
    }

    .item-price {
      font-weight: 700;
      color: var(--text-main);
      font-size: 0.9rem;
    }

    .item-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 6px;
    }

    .qty-pill {
      display: flex;
      align-items: center;
      background-color: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
    }

    .qty-btn {
      background: transparent;
      border: none;
      color: var(--text-main);
      width: 24px;
      height: 24px;
      cursor: pointer;
      font-weight: 700;
    }

    .qty-btn:hover:not(:disabled) {
      color: var(--accent-cyan);
    }

    .qty-btn:disabled {
      opacity: 0.3;
    }

    .qty-val {
      font-size: 0.8rem;
      font-weight: 700;
      padding: 0 6px;
    }

    .remove-btn {
      background: transparent;
      border: none;
      color: var(--accent-rose);
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
    }

    .remove-btn:hover {
      text-decoration: underline;
    }

    .drawer-footer {
      padding: var(--space-lg);
      border-top: 1px solid var(--border-subtle);
      background-color: var(--bg-surface-elevated);
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
      color: var(--text-muted);
    }

    .summary-val {
      color: var(--text-main);
      font-weight: 600;
    }

    .summary-free {
      color: var(--accent-emerald);
      font-weight: 700;
    }

    .total-row {
      font-size: 1.1rem;
      font-weight: 800;
      color: var(--text-main);
      border-top: 1px solid var(--border-subtle);
      padding-top: 0.6rem;
      margin-top: 0.3rem;
    }

    .total-val {
      color: var(--accent-cyan);
    }

    .checkout-btn {
      width: 100%;
      margin-top: 0.4rem;
    }

    .clear-btn {
      background: transparent;
      border: none;
      color: var(--text-dim);
      font-size: 0.75rem;
      cursor: pointer;
      text-align: center;
      margin-top: 0.2rem;
    }

    .clear-btn:hover {
      color: var(--accent-rose);
    }

    .order-success-overlay {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: var(--bg-surface);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-lg);
      z-index: 10;
    }

    .success-box {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-md);
    }

    .success-icon {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background-color: var(--accent-emerald);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      font-weight: 800;
    }

    .order-total-badge {
      background-color: var(--bg-surface-elevated);
      padding: 0.5rem 1rem;
      border-radius: var(--radius-md);
      font-weight: 700;
      color: var(--accent-cyan);
    }

    .icon {
      width: 18px;
      height: 18px;
    }
  `]
})
export class CartDrawerComponent {
  cartService = inject(CartService);

  orderSuccess = false;
  lastOrderTotal = 0;

  checkout(): void {
    this.lastOrderTotal = this.cartService.subtotal();
    this.orderSuccess = true;
    this.cartService.clearCart();
  }

  closeSuccess(): void {
    this.orderSuccess = false;
    this.cartService.closeCart();
  }

  getItemImage(item: CartItem): string {
    if (item.product.imageUrl && item.product.imageUrl.startsWith('data:image')) {
      return item.product.imageUrl;
    }
    return item.product.imageUrl || ImageHelper.getFallbackImage(item.product.sku, item.product.categoryName);
  }

  onImageError(event: Event, item: CartItem): void {
    const target = event.target as HTMLImageElement;
    if (target) {
      target.src = ImageHelper.getFallbackImage(item.product.sku, item.product.categoryName);
    }
  }
}
