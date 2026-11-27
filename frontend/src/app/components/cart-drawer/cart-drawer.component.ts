import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { CartItem } from '../../core/models/cart.model';
import { Order, OrderRequest } from '../../core/models/order.model';
import { ImageHelper } from '../../core/utils/image-fallback';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="drawer-overlay" *ngIf="cartService.isOpen()" (click)="cartService.closeCart()">
      <aside class="cart-drawer" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="drawer-header">
          <div class="header-title">
            <span class="cart-icon">🛒</span>
            <h3>سلة المشتريات</h3>
            <span class="count-pill">({{ cartService.itemCount() }} قطع)</span>
          </div>
          <button class="close-btn" (click)="cartService.closeCart()">✕</button>
        </div>

        <!-- Content -->
        <div class="drawer-content">
          <!-- Empty State -->
          <div class="empty-state" *ngIf="cartService.items().length === 0 && !lastCreatedOrder">
            <div class="empty-icon">📦</div>
            <h4>سلة المشتريات فارغة</h4>
            <p>تصفح قطع الغيار والزيوت المعتمدة وأضف ما تحتاجه لسلتك.</p>
            <button class="btn btn-primary btn-sm" (click)="cartService.closeCart()">تصفح الكتالوج</button>
          </div>

          <!-- Order Placement Success View -->
          <div class="order-success-card" *ngIf="lastCreatedOrder">
            <div class="success-icon">✓</div>
            <h3>تم تأكيد طلبك بنجاح!</h3>
            <p class="order-num-text">رقم الطلب: <strong>{{ lastCreatedOrder.orderNumber }}</strong></p>
            <div class="cod-badge">
              <span>طريقة الدفع:</span>
              <strong>كاش عند الاستلام (COD)</strong>
            </div>
            <div class="order-summary-box">
              <div class="summary-line">
                <span>اسم المستلم:</span>
                <span>{{ lastCreatedOrder.customerName }}</span>
              </div>
              <div class="summary-line">
                <span>رقم الهاتف:</span>
                <span dir="ltr">{{ lastCreatedOrder.customerPhone }}</span>
              </div>
              <div class="summary-line">
                <span>عنوان التوصيل:</span>
                <span>{{ lastCreatedOrder.deliveryAddress }}</span>
              </div>
              <div class="summary-line total-line">
                <span>إجمالي المبلغ المطلوب:</span>
                <span class="price-tag">
                  <span>{{ lastCreatedOrder.totalAmount | number:'1.2-2' }}</span>
                  <span class="price-currency">ج.م</span>
                </span>
              </div>
            </div>
            <p class="dispatch-note">سيتواصل معك مندوبنا لتأكيد موعد التسليم والتوصيل لباب بيتك.</p>
            <button class="btn btn-primary" (click)="resetSuccessAndClose()">متابعة التسوق</button>
          </div>

          <!-- Items List (When Cart has items and not showing checkout form yet) -->
          <div class="cart-items-list" *ngIf="cartService.items().length > 0 && !showCheckoutForm && !lastCreatedOrder">
            <section class="vendor-group" *ngFor="let group of cartService.vendorGroups()">
            <div class="vendor-group-header">
              <span class="vendor-group-name">🏪 {{ group.vendorName || 'متجر كارشوب الرئيسي' }}</span>
              <span class="vendor-group-count">({{ group.items.length }} منتج)</span>
            </div>
            <div class="cart-item-card" *ngFor="let item of group.items">
              <img
                [src]="getItemImage(item)"
                [alt]="item.product.nameAr || item.product.name"
                class="item-img"
                (error)="onImageError($event, item)"
              />
              <div class="item-details">
                <div class="item-brand">{{ item.product.brand || 'أصلي' }}</div>
                <h5 class="item-title">{{ item.product.nameAr || item.product.name }}</h5>
                <div class="item-price price-tag">
                  <span>{{ item.product.price | number:'1.2-2' }}</span>
                  <span class="price-currency">ج.م</span>
                </div>

                <div class="item-controls">
                  <div class="qty-pill">
                    <button class="qty-btn" (click)="cartService.updateQuantity(item.product.id, item.quantity - 1)">-</button>
                    <span class="qty-val">{{ item.quantity }}</span>
                    <button class="qty-btn" (click)="cartService.updateQuantity(item.product.id, item.quantity + 1)" [disabled]="item.quantity >= item.product.stockQuantity">+</button>
                  </div>
                  <button class="remove-btn" (click)="cartService.removeFromCart(item.product.id)">حذف</button>
                </div>
              </div>
            </div>
            <div class="vendor-group-subtotal">
              <span>مجموع هذا البائع:</span>
              <span class="price-tag">
                <span>{{ group.subtotal | number:'1.2-2' }}</span>
                <span class="price-currency">ج.م</span>
              </span>
            </div>
            </section>
            <p class="single-checkout-note" *ngIf="cartService.vendorGroups().length > 1">
              طلبك يضم منتجات من أكثر من بائع، وسيتم الدفع مرة واحدة كاش عند الاستلام.
            </p>
          </div>

          <!-- Checkout Form (Cash on Delivery) -->
          <div class="checkout-form-container" *ngIf="cartService.items().length > 0 && showCheckoutForm && !lastCreatedOrder">
            <div class="checkout-header">
              <h4>بيانات التوصيل والدفع عند الاستلام</h4>
              <button class="btn-link" (click)="showCheckoutForm = false">← العودة للسلة</button>
            </div>

            <div class="form-group">
              <label class="form-label">الاسم بالكامل *</label>
              <input type="text" class="form-control" [(ngModel)]="customerName" placeholder="مثال: أحمد محمد علي" />
            </div>

            <div class="form-group">
              <label class="form-label">رقم الموبايل المصري *</label>
              <input type="tel" class="form-control" [(ngModel)]="customerPhone" placeholder="010xxxxxxxx أو 011xxxxxxxx" dir="ltr" />
            </div>

            <div class="form-group">
              <label class="form-label">عنوان التوصيل بالتفصيل *</label>
              <textarea class="form-control" [(ngModel)]="deliveryAddress" rows="2" placeholder="المحافظة، المدينة، اسم الشارع، رقم العقار والشقة"></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">ملاحظات إضافية للطلب (اختياري)</label>
              <input type="text" class="form-control" [(ngModel)]="orderNotes" placeholder="مثال: الاتصال قبل الوصول بنصف ساعة" />
            </div>

            <div class="checkout-error" *ngIf="errorMessage">
              {{ errorMessage }}
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="drawer-footer" *ngIf="cartService.items().length > 0 && !lastCreatedOrder">
          <div class="summary-row">
            <span>المجموع الفرعي:</span>
            <span class="price-tag">
              <span>{{ cartService.subtotal() | number:'1.2-2' }}</span>
              <span class="price-currency">ج.م</span>
            </span>
          </div>
          <div class="summary-row">
            <span>مصاريف الشحن:</span>
            <span class="summary-free">مجاناً (عرض خاص)</span>
          </div>
          <div class="summary-row total-row">
            <span>الإجمالي المطلوب:</span>
            <span class="total-val price-tag">
              <span>{{ cartService.subtotal() | number:'1.2-2' }}</span>
              <span class="price-currency">ج.م</span>
            </span>
          </div>

          <button
            *ngIf="!showCheckoutForm"
            class="btn btn-primary btn-lg checkout-btn"
            (click)="proceedToCheckoutForm()"
          >
            متابعة إتمام الطلب (دفع عند الاستلام)
          </button>

          <button
            *ngIf="showCheckoutForm"
            class="btn btn-primary btn-lg checkout-btn"
            [disabled]="isSubmitting"
            (click)="submitCodOrder()"
          >
            {{ isSubmitting ? 'جاري تأكيد الطلب...' : 'تأكيد الطلب الآن كاش' }}
          </button>

          <button class="clear-btn" *ngIf="!showCheckoutForm" (click)="cartService.clearCart()">
            تفريغ السلة بالكامل
          </button>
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
      background-color: rgba(15, 23, 42, 0.5);
      backdrop-filter: blur(2px);
      z-index: 1100;
      display: flex;
      justify-content: flex-start;
    }

    .cart-drawer {
      width: 440px;
      max-width: 100vw;
      height: 100%;
      background-color: var(--color-surface);
      border-right: 1px solid var(--color-border);
      display: flex;
      flex-direction: column;
      box-shadow: var(--shadow-modal);
      position: relative;
    }

    .drawer-header {
      padding: 1.25rem;
      border-bottom: 1px solid var(--color-border);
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
      font-size: 1.1rem;
      font-weight: 800;
      color: var(--color-text);
    }

    .count-pill {
      color: var(--color-primary);
      font-weight: 700;
      font-size: 0.85rem;
    }

    .close-btn {
      background: transparent;
      border: none;
      color: var(--color-text-secondary);
      font-size: 1.1rem;
      cursor: pointer;
      padding: 4px;
    }

    .drawer-content {
      flex: 1;
      overflow-y: auto;
      padding: 1.25rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem 1rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }

    .empty-icon {
      font-size: 3rem;
    }

    .cart-items-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .vendor-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px dashed var(--color-border);
    }

    .vendor-group-header {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.85rem;
    }

    .vendor-group-name {
      font-weight: 800;
      color: var(--color-text);
    }

    .vendor-group-count {
      color: var(--color-text-muted);
      font-size: 0.75rem;
    }

    .vendor-group-subtotal {
      display: flex;
      justify-content: space-between;
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--color-text-secondary);
    }

    .single-checkout-note {
      font-size: 0.75rem;
      color: var(--color-text-muted);
      text-align: center;
    }

    .cart-item-card {
      display: flex;
      gap: 0.75rem;
      background-color: var(--color-surface-hover);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: 0.75rem;
    }

    .item-img {
      width: 70px;
      height: 70px;
      object-fit: cover;
      border-radius: var(--radius-sm);
      background-color: var(--color-surface);
    }

    .item-details {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .item-brand {
      font-size: 0.7rem;
      font-weight: 700;
      color: var(--color-primary);
    }

    .item-title {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--color-text);
      margin: 2px 0 4px;
    }

    .item-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: auto;
    }

    .qty-pill {
      display: flex;
      align-items: center;
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-sm);
    }

    .qty-btn {
      background: transparent;
      border: none;
      color: var(--color-text);
      width: 24px;
      height: 24px;
      cursor: pointer;
      font-weight: 700;
    }

    .qty-val {
      font-size: 0.8rem;
      font-weight: 800;
      padding: 0 6px;
      color: var(--color-text);
    }

    .remove-btn {
      background: transparent;
      border: none;
      color: var(--color-error);
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
    }

    .checkout-form-container {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .checkout-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .checkout-header h4 {
      font-size: 0.95rem;
      font-weight: 800;
      color: var(--color-primary);
    }

    .btn-link {
      background: transparent;
      border: none;
      color: var(--color-secondary);
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
    }

    .checkout-error {
      background: var(--color-error-bg);
      color: var(--color-error);
      padding: 0.5rem 0.75rem;
      border-radius: var(--radius-md);
      font-size: 0.8rem;
      font-weight: 700;
    }

    .order-success-card {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      padding: 1.5rem 0;
    }

    .success-icon {
      width: 54px;
      height: 54px;
      border-radius: 50%;
      background: var(--color-success-bg);
      color: var(--color-success);
      border: 2px solid var(--color-success);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
      font-weight: 900;
    }

    .order-num-text {
      font-size: 1rem;
      color: var(--color-text);
    }

    .cod-badge {
      background: var(--color-primary-subtle);
      border: 1px solid var(--color-border);
      color: var(--color-primary);
      padding: 0.35rem 0.75rem;
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      display: flex;
      gap: 0.4rem;
    }

    .order-summary-box {
      width: 100%;
      background: var(--color-surface-hover);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: 0.85rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      text-align: right;
      font-size: 0.85rem;
    }

    .summary-line {
      display: flex;
      justify-content: space-between;
      color: var(--color-text-secondary);
    }

    .summary-line.total-line {
      border-top: 1px solid var(--color-border);
      padding-top: 0.5rem;
      font-weight: 800;
      color: var(--color-text);
    }

    .dispatch-note {
      font-size: 0.8rem;
      color: var(--color-text-muted);
      line-height: 1.5;
    }

    .drawer-footer {
      padding: 1.25rem;
      border-top: 1px solid var(--border-subtle);
      background-color: var(--bg-tertiary);
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
      color: var(--text-secondary);
    }

    .summary-free {
      color: var(--status-success);
      font-weight: 800;
    }

    .total-row {
      font-size: 1.1rem;
      font-weight: 800;
      color: #fff;
      border-top: 1px solid var(--border-subtle);
      padding-top: 0.6rem;
      margin-top: 0.25rem;
    }

    .total-val {
      color: var(--accent-gold);
    }

    .checkout-btn {
      width: 100%;
      margin-top: 0.4rem;
    }

    .clear-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-size: 0.8rem;
      cursor: pointer;
      text-align: center;
      margin-top: 0.2rem;
    }

    .clear-btn:hover {
      color: var(--status-danger);
    }
  `]
})
export class CartDrawerComponent {
  cartService = inject(CartService);
  orderService = inject(OrderService);
  authService = inject(AuthService);

  showCheckoutForm = false;
  isSubmitting = false;
  errorMessage = '';

  customerName = '';
  customerPhone = '';
  deliveryAddress = '';
  orderNotes = '';

  lastCreatedOrder: Order | null = null;

  proceedToCheckoutForm(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.customerName = user.fullName || user.username || '';
      this.customerPhone = user.phone || '';
    }
    this.showCheckoutForm = true;
    this.errorMessage = '';
  }

  submitCodOrder(): void {
    if (!this.customerName.trim()) {
      this.errorMessage = 'يرجى إدخال اسم العميل بالكامل';
      return;
    }
    if (!this.customerPhone.trim() || this.customerPhone.trim().length < 10) {
      this.errorMessage = 'يرجى إدخال رقم هاتف محمول مصري صحيح';
      return;
    }
    if (!this.deliveryAddress.trim()) {
      this.errorMessage = 'يرجى إدخال عنوان التوصيل بالتفصيل';
      return;
    }

    const items = this.cartService.items().map(i => ({
      productId: i.product.id,
      quantity: i.quantity
    }));

    const req: OrderRequest = {
      customerName: this.customerName.trim(),
      customerPhone: this.customerPhone.trim(),
      deliveryAddress: this.deliveryAddress.trim(),
      orderNotes: this.orderNotes.trim() || undefined,
      items
    };

    this.isSubmitting = true;
    this.errorMessage = '';

    this.orderService.createOrder(req).subscribe({
      next: res => {
        this.isSubmitting = false;
        if (res.data) {
          this.lastCreatedOrder = res.data;
          this.cartService.clearCart();
        }
      },
      error: err => {
        this.isSubmitting = false;
        this.errorMessage = err.error?.message || 'تعذر إتمام الطلب، تأكد من تسجيل الدخول وتوافر الكميات بالمخزن';
      }
    });
  }

  resetSuccessAndClose(): void {
    this.lastCreatedOrder = null;
    this.showCheckoutForm = false;
    this.cartService.closeCart();
  }

  getItemImage(item: CartItem): string {
    if (item.product.imageUrl && item.product.imageUrl.startsWith('data:image')) {
      return item.product.imageUrl;
    }
    return item.product.imageUrl || ImageHelper.getFallbackImage(item.product.partNumber || item.product.name, item.product.categoryName, item.product.isOil);
  }

  onImageError(event: Event, item: CartItem): void {
    const target = event.target as HTMLImageElement;
    if (target) {
      target.src = ImageHelper.getFallbackImage(item.product.partNumber || item.product.name, item.product.categoryName, item.product.isOil);
    }
  }
}
