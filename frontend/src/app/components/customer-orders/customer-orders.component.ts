import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { Order } from '../../core/models/order.model';
import { VendorOrderItemStatus } from '../../core/models/vendor.model';

@Component({
  selector: 'app-customer-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="orders-page container">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h2 class="page-title">📦 طلباتي وسجل المشتريات</h2>
          <p class="page-subtitle">تتبع حالة طلبات قطع الغيار والزيوت المشتراة بنظام الدفع عند الاستلام.</p>
        </div>
      </div>

      <!-- Auth notice -->
      <div class="card auth-notice" *ngIf="!authService.isLoggedIn()">
        <h3>يرجى تسجيل الدخول</h3>
        <p>قم بتسجيل الدخول كعميل لتتمكن من تتبع طلباتك السابقة والحالية.</p>
      </div>

      <!-- Loading state -->
      <div class="loading-state" *ngIf="loading">
        <p>جاري تحميل سجل الطلبات...</p>
      </div>

      <!-- Empty state -->
      <div class="card empty-state" *ngIf="!loading && authService.isLoggedIn() && orders.length === 0">
        <div class="empty-emoji">🛒</div>
        <h3>لا توجد طلبات مسجلة حتى الآن</h3>
        <p>قم بإضافة قطع غيار أو زيوت لسلتك وتأكيد طلبك بالدفع عند الاستلام كاش.</p>
      </div>

      <!-- Orders List -->
      <div class="orders-list" *ngIf="!loading && orders.length > 0">
        <div class="card order-card" *ngFor="let ord of orders">
          <div class="order-header">
            <div class="order-id-group">
              <span class="order-num-label">طلب رقم:</span>
              <span class="order-num-val">{{ ord.orderNumber }}</span>
            </div>
            <div class="status-badge" [ngClass]="getStatusClass(ord.status)">
              {{ getStatusLabel(ord.status) }}
            </div>
          </div>

          <div class="order-meta-row">
            <span class="meta-date">تاريخ الطلب: {{ ord.createdAt | date:'yyyy/MM/dd - hh:mm a' }}</span>
            <span class="cod-tag">💵 الدفع عند الاستلام كاش</span>
          </div>

          <!-- Items list -->
          <div class="order-items-table">
            <div class="order-item-row" *ngFor="let item of ord.items">
              <div class="item-name-col">
                <strong>{{ item.productName }}</strong>
                <span class="qty-multiplier"> × {{ item.quantity }}</span>
                <div class="item-vendor-row">
                  <span class="item-vendor">🏪 {{ item.vendorName || houseStoreLabel }}</span>
                  <span
                    class="fulfillment-badge"
                    *ngIf="item.fulfillmentStatus"
                    [ngClass]="getFulfillmentClass(item.fulfillmentStatus)"
                  >
                    {{ getFulfillmentLabel(item.fulfillmentStatus) }}
                  </span>
                </div>
              </div>
              <div class="item-subtotal-col price-tag">
                <span>{{ item.totalPrice | number:'1.2-2' }}</span>
                <span class="price-currency">ج.م</span>
              </div>
            </div>
          </div>

          <!-- Total and address details -->
          <div class="order-footer">
            <div class="address-box">
              <span class="addr-label">عنوان الشحن:</span>
              <span class="addr-val">{{ ord.deliveryAddress }} (هاتف: {{ ord.customerPhone }})</span>
            </div>

            <div class="total-box">
              <span class="total-label">المبلغ الإجمالي المطلوب:</span>
              <span class="total-amount price-tag">
                <span>{{ ord.totalAmount | number:'1.2-2' }}</span>
                <span class="price-currency">ج.م</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .orders-page {
      padding-top: 2rem;
      padding-bottom: 3rem;
    }

    .page-header {
      margin-bottom: 2rem;
    }

    .page-title {
      font-size: 1.8rem;
      font-weight: 900;
      color: #fff;
    }

    .page-subtitle {
      color: var(--text-secondary);
      font-size: 0.95rem;
      margin-top: 0.25rem;
    }

    .auth-notice, .empty-state {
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

    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .order-card {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      border: 1px solid var(--color-border);
      background-color: var(--color-surface);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm);
    }

    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .order-id-group {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .order-num-label {
      color: var(--color-text-secondary);
      font-size: 0.9rem;
    }

    .order-num-val {
      color: var(--color-primary);
      font-weight: 900;
      font-family: var(--font-mono);
      font-size: 1.1rem;
    }

    .status-badge {
      padding: 0.3rem 0.75rem;
      border-radius: var(--radius-full);
      font-size: 0.8rem;
      font-weight: 800;
    }

    .status-pending {
      background: var(--color-warning-bg);
      color: var(--color-warning);
      border: 1px solid var(--color-warning-border);
    }

    .status-confirmed {
      background: var(--color-info-bg);
      color: var(--color-info);
      border: 1px solid var(--color-info-border);
    }

    .status-completed {
      background: var(--color-success-bg);
      color: var(--color-success);
      border: 1px solid var(--color-success-border);
    }

    .status-cancelled {
      background: var(--color-error-bg);
      color: var(--color-error);
      border: 1px solid var(--color-error-border);
    }

    .order-meta-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
      color: var(--color-text-muted);
      border-bottom: 1px solid var(--color-border);
      padding-bottom: 0.6rem;
    }

    .cod-tag {
      color: var(--color-primary);
      font-weight: 700;
    }

    .order-items-table {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      background: var(--color-surface-hover);
      padding: 0.85rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--color-border);
    }

    .order-item-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.9rem;
    }

    .item-vendor-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: 0.25rem;
    }

    .item-vendor {
      font-size: 0.78rem;
      color: var(--color-text-muted);
      font-weight: 700;
    }

    .fulfillment-badge {
      padding: 0.1rem 0.5rem;
      border-radius: var(--radius-full);
      font-size: 0.7rem;
      font-weight: 800;
    }

    .fulfillment-shipped {
      background: var(--color-primary-subtle);
      color: var(--color-primary);
      border: 1px solid var(--color-border);
    }

    .qty-multiplier {
      color: var(--color-secondary);
      font-weight: 700;
    }

    .order-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      padding-top: 0.5rem;
    }

    .address-box {
      font-size: 0.85rem;
      color: var(--text-secondary);
      display: flex;
      gap: 0.4rem;
    }

    .addr-label {
      color: var(--text-muted);
    }

    .total-box {
      display: flex;
      align-items: baseline;
      gap: 0.6rem;
    }

    .total-label {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-secondary);
    }

    .total-amount {
      font-size: 1.3rem;
      font-weight: 900;
      color: var(--accent-gold);
    }
  `]
})
export class CustomerOrdersComponent implements OnInit {
  orderService = inject(OrderService);
  authService = inject(AuthService);
  cdr = inject(ChangeDetectorRef);

  orders: Order[] = [];
  loading = false;
  readonly houseStoreLabel = 'متجر كارشوب الرئيسي';

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.loadOrders();
    }
  }

  loadOrders(): void {
    this.loading = true;
    this.orderService.getMyOrders().subscribe({
      next: res => {
        this.loading = false;
        if (res.data) {
          this.orders = res.data;
          this.cdr.markForCheck();
        }
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'status-pending';
      case 'CONFIRMED': return 'status-confirmed';
      case 'COMPLETED': return 'status-completed';
      case 'CANCELLED': return 'status-cancelled';
      default: return '';
    }
  }

  getFulfillmentClass(status: VendorOrderItemStatus): string {
    switch (status) {
      case 'PENDING': return 'status-pending';
      case 'CONFIRMED': return 'status-confirmed';
      case 'SHIPPED': return 'fulfillment-shipped';
      case 'DELIVERED': return 'status-completed';
      case 'CANCELLED': return 'status-cancelled';
      default: return '';
    }
  }

  getFulfillmentLabel(status: VendorOrderItemStatus): string {
    switch (status) {
      case 'PENDING': return 'بانتظار تأكيد البائع';
      case 'CONFIRMED': return 'أكده البائع';
      case 'SHIPPED': return 'تم الشحن';
      case 'DELIVERED': return 'تم التسليم';
      case 'CANCELLED': return 'ألغاه البائع';
      default: return status;
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'PENDING': return 'قيد المراجعة والتجهيز';
      case 'CONFIRMED': return 'تم التأكيد وجاري التوصيل';
      case 'COMPLETED': return 'تم التوصيل والاستلام';
      case 'CANCELLED': return 'تم الإلغاء';
      default: return status;
    }
  }
}
