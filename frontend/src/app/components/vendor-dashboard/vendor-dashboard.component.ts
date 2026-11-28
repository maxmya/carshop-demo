import { Component, OnInit, inject, ChangeDetectorRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VendorService } from '../../core/services/vendor.service';
import { ProductService } from '../../core/services/product.service';
import { AuthService } from '../../core/services/auth.service';
import { Product, Category, ProductRequest } from '../../core/models/product.model';
import { Order, OrderItem } from '../../core/models/order.model';
import { Vendor, VendorOrderItemStatus, VendorProfileUpdate, VendorStatus } from '../../core/models/vendor.model';

type VendorTab = 'profile' | 'products' | 'orders' | 'stats';

@Component({
  selector: 'app-vendor-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="vendor-portal-wrapper" dir="rtl">
      <header class="vendor-topbar">
        <div class="container topbar-inner">
          <div class="vendor-brand">
            <span class="vendor-badge">VENDOR</span>
            <div class="brand-titles">
              <h2>لوحة التاجر{{ vendor ? ' — ' + (vendor.storeNameAr || vendor.storeName) : '' }}</h2>
              <span class="brand-caption">إدارة متجرك ومنتجاتك وطلبات عملائك على كارشوب</span>
            </div>
          </div>
          <span *ngIf="vendor" class="status-badge" [ngClass]="'status-' + vendor.status.toLowerCase()">
            {{ getVendorStatusLabel(vendor.status) }}
          </span>
        </div>
      </header>

      <div class="container" *ngIf="vendor && !isApproved">
        <div class="status-banner" [class.suspended]="vendor.status === 'SUSPENDED'">
          <ng-container *ngIf="vendor.status === 'PENDING'">
            ⏳ حساب متجرك قيد المراجعة من الإدارة. لا يمكنك إضافة أو تعديل المنتجات حتى تتم الموافقة.
          </ng-container>
          <ng-container *ngIf="vendor.status === 'SUSPENDED'">
            ⛔ تم إيقاف متجرك مؤقتاً. لا يمكنك إضافة أو تعديل المنتجات. يرجى التواصل مع الإدارة.
          </ng-container>
        </div>
      </div>

      <nav class="vendor-nav-tabs">
        <div class="container nav-tabs-inner">
          <button type="button" class="tab-btn" [class.active]="activeTab === 'profile'" (click)="selectTab('profile')">
            🏪 ملف المتجر
          </button>
          <button type="button" class="tab-btn" [class.active]="activeTab === 'products'" (click)="selectTab('products')">
            📦 منتجاتي
          </button>
          <button type="button" class="tab-btn" [class.active]="activeTab === 'orders'" (click)="selectTab('orders')">
            🛒 الطلبات
            <span class="nav-counter" *ngIf="getPendingItemsCount() > 0">{{ getPendingItemsCount() }}</span>
          </button>
          <button type="button" class="tab-btn" [class.active]="activeTab === 'stats'" (click)="selectTab('stats')">
            📊 الإحصائيات
          </button>
        </div>
      </nav>

      <main class="container vendor-main">
        <div class="system-message" *ngIf="systemMessage">
          {{ systemMessage }}
          <button type="button" class="msg-close" (click)="systemMessage = ''">✕</button>
        </div>
        <div class="error-message" *ngIf="errorMessage">
          {{ errorMessage }}
          <button type="button" class="msg-close" (click)="errorMessage = ''">✕</button>
        </div>

        <!-- (a) Store profile -->
        <section *ngIf="activeTab === 'profile'" class="tab-section profile-section">
          <div class="section-header">
            <h3>ملف المتجر</h3>
            <button *ngIf="vendor && !editingProfile" type="button" class="btn btn-secondary btn-sm edit-profile-btn" (click)="startEditProfile()">
              ✏️ تعديل
            </button>
          </div>

          <div *ngIf="!vendor" class="empty-state">جاري تحميل بيانات المتجر...</div>

          <div *ngIf="vendor && !editingProfile" class="card profile-card">
            <div class="profile-head">
              <img *ngIf="vendor.logoUrl" [src]="vendor.logoUrl" alt="" class="profile-logo" />
              <div>
                <h4 class="profile-name">{{ vendor.storeNameAr || vendor.storeName }}</h4>
                <div class="text-muted font-sm" *ngIf="vendor.storeNameAr">{{ vendor.storeName }}</div>
                <div class="text-muted font-sm mono">/{{ vendor.slug }}</div>
              </div>
            </div>
            <dl class="profile-details">
              <dt>الحالة</dt>
              <dd>
                <span class="status-badge profile-status" [ngClass]="'status-' + vendor.status.toLowerCase()">
                  {{ getVendorStatusLabel(vendor.status) }}
                </span>
              </dd>
              <dt>الهاتف</dt>
              <dd class="mono">{{ vendor.phone || '—' }}</dd>
              <dt>الوصف</dt>
              <dd>{{ vendor.description || '—' }}</dd>
              <dt>تاريخ الانضمام</dt>
              <dd>{{ vendor.createdAt | date:'yyyy-MM-dd' }}</dd>
            </dl>
          </div>

          <form *ngIf="vendor && editingProfile" class="card profile-form" (ngSubmit)="saveProfile()">
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">اسم المتجر (English)</label>
                <input class="form-control" name="storeName" [(ngModel)]="profileForm.storeName" required />
              </div>
              <div class="form-group">
                <label class="form-label">اسم المتجر (عربي)</label>
                <input class="form-control" name="storeNameAr" [(ngModel)]="profileForm.storeNameAr" />
              </div>
              <div class="form-group">
                <label class="form-label">الهاتف</label>
                <input class="form-control" name="phone" [(ngModel)]="profileForm.phone" />
              </div>
              <div class="form-group">
                <label class="form-label">رابط الشعار</label>
                <input class="form-control" name="logoUrl" [(ngModel)]="profileForm.logoUrl" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">الوصف</label>
              <textarea class="form-control" name="description" rows="3" [(ngModel)]="profileForm.description"></textarea>
            </div>
            <div class="form-error" *ngIf="profileError">{{ profileError }}</div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary btn-sm" [disabled]="savingProfile">حفظ</button>
              <button type="button" class="btn btn-secondary btn-sm" (click)="editingProfile = false">إلغاء</button>
            </div>
          </form>
        </section>

        <!-- (b) My products -->
        <section *ngIf="activeTab === 'products'" class="tab-section products-section">
          <div class="section-header">
            <h3>منتجاتي ({{ products.length }})</h3>
            <button
              type="button"
              class="btn btn-primary btn-sm add-product-btn"
              [disabled]="!isApproved"
              (click)="openCreateProduct()"
            >
              ➕ إضافة منتج
            </button>
          </div>

          <form *ngIf="showProductForm" class="card product-form" (ngSubmit)="saveProduct()">
            <h4>{{ editingProductId ? 'تعديل المنتج' : 'منتج جديد' }}</h4>
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">الاسم (English)</label>
                <input class="form-control" name="prodName" [(ngModel)]="productForm.name" />
              </div>
              <div class="form-group">
                <label class="form-label">الاسم (عربي)</label>
                <input class="form-control" name="prodNameAr" [(ngModel)]="productForm.nameAr" />
              </div>
              <div class="form-group">
                <label class="form-label">التصنيف</label>
                <select class="form-control" name="prodCategory" [(ngModel)]="productForm.categoryId">
                  <option *ngFor="let c of categories" [ngValue]="c.id">{{ c.nameAr || c.name }}</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">الماركة</label>
                <input class="form-control" name="prodBrand" [(ngModel)]="productForm.brand" />
              </div>
              <div class="form-group">
                <label class="form-label">رقم القطعة</label>
                <input class="form-control" name="prodPart" [(ngModel)]="productForm.partNumber" />
              </div>
              <div class="form-group">
                <label class="form-label">رقم OEM</label>
                <input class="form-control" name="prodOem" [(ngModel)]="productForm.oemNumber" />
              </div>
              <div class="form-group">
                <label class="form-label">السعر (ج.م)</label>
                <input class="form-control" type="number" min="0" name="prodPrice" [(ngModel)]="productForm.price" />
              </div>
              <div class="form-group">
                <label class="form-label">المخزون</label>
                <input class="form-control" type="number" min="0" name="prodStock" [(ngModel)]="productForm.stockQuantity" />
              </div>
              <div class="form-group">
                <label class="form-label">رابط الصورة</label>
                <input class="form-control" name="prodImage" [(ngModel)]="productForm.imageUrl" />
              </div>
              <div class="form-group checkbox-group">
                <label><input type="checkbox" name="prodIsOil" [(ngModel)]="productForm.isOil" /> زيت محرك</label>
              </div>
              <ng-container *ngIf="productForm.isOil">
                <div class="form-group">
                  <label class="form-label">اللزوجة</label>
                  <input class="form-control" name="prodVisc" [(ngModel)]="productForm.oilViscosity" />
                </div>
                <div class="form-group">
                  <label class="form-label">حجم العبوة</label>
                  <input class="form-control" name="prodPkg" [(ngModel)]="productForm.oilPackageSize" />
                </div>
              </ng-container>
            </div>
            <div class="form-group">
              <label class="form-label">الوصف</label>
              <textarea class="form-control" name="prodDesc" rows="2" [(ngModel)]="productForm.description"></textarea>
            </div>
            <div class="form-error" *ngIf="productError">{{ productError }}</div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary btn-sm" [disabled]="!isApproved || savingProduct">حفظ</button>
              <button type="button" class="btn btn-secondary btn-sm" (click)="closeProductForm()">إلغاء</button>
            </div>
          </form>

          <div class="table-wrap">
            <table class="data-table products-table">
              <thead>
                <tr>
                  <th>المنتج</th>
                  <th>التصنيف</th>
                  <th>السعر</th>
                  <th>المخزون</th>
                  <th>الحالة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let p of products">
                  <td>
                    <div class="font-bold">{{ p.nameAr || p.name }}</div>
                    <div class="text-muted font-sm mono" *ngIf="p.partNumber">{{ p.partNumber }}</div>
                  </td>
                  <td>{{ p.categoryNameAr || p.categoryName || '—' }}</td>
                  <td class="mono">{{ p.price | number:'1.0-2' }} ج.م</td>
                  <td>
                    <div class="stock-ctrl">
                      <button type="button" class="btn btn-secondary btn-sm stock-dec-btn" [disabled]="!isApproved || p.stockQuantity <= 0" (click)="adjustStock(p, -1)">−</button>
                      <span class="mono stock-value" [class.text-danger]="p.stockQuantity === 0">{{ p.stockQuantity }}</span>
                      <button type="button" class="btn btn-secondary btn-sm stock-inc-btn" [disabled]="!isApproved" (click)="adjustStock(p, 1)">+</button>
                    </div>
                  </td>
                  <td>
                    <button
                      type="button"
                      class="badge active-toggle-btn"
                      [class.badge-success]="p.isActive"
                      [class.badge-secondary]="!p.isActive"
                      [disabled]="!isApproved"
                      (click)="toggleActive(p)"
                    >
                      {{ p.isActive ? 'نشط' : 'مخفي' }}
                    </button>
                  </td>
                  <td class="row-actions">
                    <button type="button" class="btn btn-secondary btn-sm edit-product-btn" [disabled]="!isApproved" (click)="openEditProduct(p)">✏️</button>
                    <button type="button" class="btn btn-danger btn-sm delete-product-btn" [disabled]="!isApproved" (click)="deleteProduct(p)">🗑️</button>
                  </td>
                </tr>
                <tr *ngIf="products.length === 0">
                  <td colspan="6" class="empty-state">لا توجد منتجات بعد</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- (c) Orders -->
        <section *ngIf="activeTab === 'orders'" class="tab-section orders-section">
          <div class="section-header">
            <h3>طلبات متجري ({{ orders.length }})</h3>
          </div>

          <div *ngIf="orders.length === 0" class="empty-state">لا توجد طلبات حتى الآن</div>

          <div class="card order-card" *ngFor="let order of orders">
            <div class="order-head">
              <div>
                <span class="font-bold mono">{{ order.orderNumber }}</span>
                <span class="text-muted font-sm"> · {{ order.createdAt | date:'yyyy-MM-dd HH:mm' }}</span>
              </div>
              <div class="font-bold mono">{{ getOrderVendorTotal(order) | number:'1.0-2' }} ج.م</div>
            </div>
            <div class="delivery-info">
              <div><span class="text-muted">العميل:</span> {{ order.customerName }}</div>
              <div><span class="text-muted">الهاتف:</span> <span class="mono">{{ order.customerPhone }}</span></div>
              <div><span class="text-muted">العنوان:</span> {{ order.deliveryAddress }}</div>
              <div *ngIf="order.orderNotes"><span class="text-muted">ملاحظات:</span> {{ order.orderNotes }}</div>
            </div>
            <table class="data-table order-items-table">
              <thead>
                <tr>
                  <th>المنتج</th>
                  <th>الكمية</th>
                  <th>الإجمالي</th>
                  <th>حالة التجهيز</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let item of getMyItems(order)" class="order-item-row">
                  <td>{{ item.productName }}</td>
                  <td class="mono">{{ item.quantity }}</td>
                  <td class="mono">{{ item.totalPrice | number:'1.0-2' }}</td>
                  <td>
                    <select
                      class="form-control item-status-select"
                      [ngModel]="item.fulfillmentStatus || 'PENDING'"
                      (ngModelChange)="updateItemStatus(order, item, $event)"
                      [disabled]="!item.id || updatingItemId === item.id"
                    >
                      <option *ngFor="let s of itemStatuses" [value]="s">{{ getItemStatusLabel(s) }}</option>
                    </select>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- (d) Stats -->
        <section *ngIf="activeTab === 'stats'" class="tab-section stats-section">
          <div class="stats-grid">
            <div class="card stat-card">
              <span class="stat-label">عدد المنتجات</span>
              <span class="stat-value stat-products">{{ products.length }}</span>
            </div>
            <div class="card stat-card">
              <span class="stat-label">عناصر بانتظار التجهيز</span>
              <span class="stat-value stat-pending">{{ getPendingItemsCount() }}</span>
            </div>
            <div class="card stat-card">
              <span class="stat-label">الإيرادات (عناصر تم تسليمها)</span>
              <span class="stat-value stat-revenue">{{ getDeliveredRevenue() | number:'1.0-2' }} ج.م</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  `,
  styles: [`
    .vendor-portal-wrapper {
      min-height: 100vh;
      background-color: var(--color-bg);
      color: var(--color-text);
    }

    .vendor-topbar {
      background-color: var(--color-surface);
      border-bottom: 1px solid var(--color-border);
      padding: 0.85rem 0;
    }

    .topbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    .vendor-brand {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    .vendor-badge {
      background-color: var(--color-secondary);
      color: #fff;
      font-weight: 900;
      font-size: 0.75rem;
      padding: 0.25rem 0.6rem;
      border-radius: var(--radius-sm);
      letter-spacing: 0.05em;
    }

    .brand-titles h2 {
      font-size: 1.15rem;
      font-weight: 900;
      margin: 0;
      line-height: 1.2;
    }

    .brand-caption {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    .status-badge {
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.2rem 0.65rem;
      border-radius: var(--radius-full);
      border: 1px solid transparent;
    }

    .status-approved {
      color: var(--color-success);
      background-color: var(--color-success-bg);
      border-color: var(--color-success-border);
    }

    .status-pending {
      color: var(--color-warning);
      background-color: var(--color-warning-bg);
      border-color: var(--color-warning-border);
    }

    .status-suspended {
      color: var(--color-error);
      background-color: var(--color-error-bg);
      border-color: var(--color-error-border);
    }

    .status-banner {
      margin-top: 1rem;
      padding: 0.85rem 1rem;
      border-radius: var(--radius-md);
      font-weight: 700;
      font-size: 0.9rem;
      color: var(--color-warning);
      background-color: var(--color-warning-bg);
      border: 1px solid var(--color-warning-border);
    }

    .status-banner.suspended {
      color: var(--color-error);
      background-color: var(--color-error-bg);
      border-color: var(--color-error-border);
    }

    .vendor-nav-tabs {
      background-color: var(--color-surface-hover);
      border-bottom: 1px solid var(--color-border);
      margin-top: 1rem;
      position: sticky;
      top: 0;
      z-index: 850;
    }

    .nav-tabs-inner {
      display: flex;
      gap: 0.35rem;
      overflow-x: auto;
      padding: 0.35rem 0;
    }

    .tab-btn {
      background: transparent;
      border: none;
      color: var(--color-text-secondary);
      font-weight: 700;
      font-size: 0.9rem;
      padding: 0.6rem 1rem;
      border-radius: var(--radius-base);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.4rem;
      white-space: nowrap;
      transition: background-color var(--transition-fast);
    }

    .tab-btn:hover {
      background-color: var(--color-surface);
    }

    .tab-btn.active {
      background-color: var(--color-surface);
      color: var(--color-primary);
      box-shadow: var(--shadow-sm);
    }

    .nav-counter {
      background-color: var(--color-error);
      color: #fff;
      font-size: 0.7rem;
      padding: 0 0.45rem;
      border-radius: var(--radius-full);
    }

    .vendor-main {
      padding-top: 1.25rem;
      padding-bottom: 2rem;
    }

    .system-message,
    .error-message {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.65rem 1rem;
      border-radius: var(--radius-base);
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }

    .system-message {
      color: var(--color-success);
      background-color: var(--color-success-bg);
      border: 1px solid var(--color-success-border);
    }

    .error-message {
      color: var(--color-error);
      background-color: var(--color-error-bg);
      border: 1px solid var(--color-error-border);
    }

    .msg-close {
      background: none;
      border: none;
      cursor: pointer;
      color: inherit;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .section-header h3 {
      margin: 0;
      font-size: 1.05rem;
      font-weight: 900;
    }

    .profile-head {
      display: flex;
      gap: 1rem;
      align-items: center;
      margin-bottom: 1rem;
    }

    .profile-logo {
      width: 64px;
      height: 64px;
      object-fit: cover;
      border-radius: var(--radius-md);
      border: 1px solid var(--color-border);
    }

    .profile-name {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 900;
    }

    .profile-details {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 0.5rem 1.25rem;
      margin: 0;
    }

    .profile-details dt {
      color: var(--color-text-muted);
      font-size: 0.85rem;
    }

    .profile-details dd {
      margin: 0;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 0 1rem;
    }

    .checkbox-group {
      display: flex;
      align-items: flex-end;
    }

    .form-actions {
      display: flex;
      gap: 0.5rem;
    }

    .form-error {
      color: var(--color-error);
      font-size: 0.85rem;
      margin-bottom: 0.75rem;
    }

    .product-form {
      margin-bottom: 1rem;
    }

    .product-form h4 {
      margin: 0 0 0.75rem;
    }

    .table-wrap {
      overflow-x: auto;
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.88rem;
    }

    .data-table th {
      text-align: right;
      background-color: var(--color-surface-hover);
      color: var(--color-text-secondary);
      font-weight: 700;
      padding: 0.6rem 0.75rem;
      border-bottom: 1px solid var(--color-border);
    }

    .data-table td {
      padding: 0.55rem 0.75rem;
      border-bottom: 1px solid var(--color-border-subtle);
      vertical-align: middle;
    }

    .stock-ctrl {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }

    .stock-value {
      min-width: 2rem;
      text-align: center;
    }

    .active-toggle-btn {
      cursor: pointer;
      border: none;
    }

    .active-toggle-btn:disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }

    .row-actions {
      display: flex;
      gap: 0.35rem;
    }

    .order-card {
      margin-bottom: 1rem;
    }

    .order-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.65rem;
    }

    .delivery-info {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 0.35rem 1rem;
      font-size: 0.85rem;
      padding: 0.65rem;
      background-color: var(--color-surface-hover);
      border-radius: var(--radius-base);
      margin-bottom: 0.75rem;
    }

    .item-status-select {
      min-width: 140px;
      padding: 0.3rem 0.5rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1rem;
    }

    .stat-card {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    .stat-label {
      color: var(--color-text-muted);
      font-size: 0.85rem;
    }

    .stat-value {
      font-size: 1.6rem;
      font-weight: 900;
      font-family: var(--font-mono);
      color: var(--color-primary);
    }

    .empty-state {
      text-align: center;
      color: var(--color-text-muted);
      padding: 1.5rem;
    }

    .mono { font-family: var(--font-mono); }
    .font-sm { font-size: 0.8rem; }
    .font-bold { font-weight: 700; }
    .text-muted { color: var(--color-text-muted); }
    .text-danger { color: var(--color-error); }
  `]
})
export class VendorDashboardComponent implements OnInit {
  vendorService = inject(VendorService);
  productService = inject(ProductService);
  authService = inject(AuthService);
  cdr = inject(ChangeDetectorRef);

  activeTab: VendorTab = 'profile';
  systemMessage = '';
  errorMessage = '';

  readonly itemStatuses: VendorOrderItemStatus[] = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  vendor: Vendor | null = null;
  products: Product[] = [];
  categories: Category[] = [];
  orders: Order[] = [];

  // Profile edit state
  editingProfile = false;
  savingProfile = false;
  profileError = '';
  profileForm: VendorProfileUpdate = {};

  // Product form state
  showProductForm = false;
  savingProduct = false;
  editingProductId: number | null = null;
  productError = '';
  productForm: ProductRequest = this.emptyProductForm();

  updatingItemId: number | null = null;

  constructor() {
    effect(() => {
      if (!this.authService.isVendor()) {
        this.vendor = null;
        this.products = [];
        this.orders = [];
        this.cdr.markForCheck();
      }
    });
  }

  ngOnInit(): void {
    if (this.authService.isVendor()) {
      this.loadAllData();
    }
  }

  selectTab(tab: VendorTab): void {
    this.activeTab = tab;
    this.cdr.markForCheck();
  }

  /** Product actions are only allowed once the admin approved the store. */
  get isApproved(): boolean {
    return this.vendor?.status === 'APPROVED';
  }

  loadAllData(): void {
    this.loadProfile();
    this.loadProducts();
    this.loadCategories();
    this.loadOrders();
  }

  loadProfile(): void {
    this.vendorService.getProfile().subscribe({
      next: res => {
        this.vendor = res.data;
        this.cdr.markForCheck();
      },
      error: err => this.showError(err, 'تعذر تحميل بيانات المتجر')
    });
  }

  loadProducts(): void {
    this.vendorService.getProducts().subscribe({
      next: res => {
        this.products = res.data || [];
        this.cdr.markForCheck();
      },
      error: err => this.showError(err, 'تعذر تحميل المنتجات')
    });
  }

  loadCategories(): void {
    this.productService.getActiveCategories().subscribe({
      next: res => {
        this.categories = res.data || [];
        this.cdr.markForCheck();
      }
    });
  }

  loadOrders(): void {
    this.vendorService.getOrders().subscribe({
      next: res => {
        this.orders = res.data || [];
        this.cdr.markForCheck();
      },
      error: err => this.showError(err, 'تعذر تحميل الطلبات')
    });
  }

  // --- Profile ---
  startEditProfile(): void {
    if (!this.vendor) return;
    this.profileForm = {
      storeName: this.vendor.storeName,
      storeNameAr: this.vendor.storeNameAr || '',
      description: this.vendor.description || '',
      phone: this.vendor.phone || '',
      logoUrl: this.vendor.logoUrl || ''
    };
    this.profileError = '';
    this.editingProfile = true;
  }

  saveProfile(): void {
    const storeName = (this.profileForm.storeName || '').trim();
    if (!storeName) {
      this.profileError = 'يرجى إدخال اسم المتجر';
      return;
    }
    const req: VendorProfileUpdate = {
      storeName,
      storeNameAr: this.profileForm.storeNameAr?.trim() || undefined,
      description: this.profileForm.description?.trim() || undefined,
      phone: this.profileForm.phone?.trim() || undefined,
      logoUrl: this.profileForm.logoUrl?.trim() || undefined
    };
    this.savingProfile = true;
    this.vendorService.updateProfile(req).subscribe({
      next: res => {
        this.vendor = res.data;
        this.savingProfile = false;
        this.editingProfile = false;
        this.systemMessage = 'تم تحديث بيانات المتجر بنجاح';
        this.cdr.markForCheck();
      },
      error: err => {
        this.savingProfile = false;
        this.profileError = err.error?.message || 'تعذر تحديث بيانات المتجر';
        this.cdr.markForCheck();
      }
    });
  }

  // --- Products ---
  private emptyProductForm(): ProductRequest {
    return {
      name: '',
      nameAr: '',
      description: '',
      price: 0,
      imageUrl: '',
      categoryId: 0,
      brand: '',
      partNumber: '',
      oemNumber: '',
      stockQuantity: 0,
      isActive: true,
      isOil: false,
      oilViscosity: '',
      oilPackageSize: ''
    };
  }

  /** Builds a full update payload from an existing product, applying overrides. */
  private toProductRequest(p: Product, overrides: Partial<ProductRequest> = {}): ProductRequest {
    return {
      name: p.name,
      nameAr: p.nameAr,
      description: p.description,
      price: p.price,
      imageUrl: p.imageUrl,
      categoryId: p.categoryId ?? this.categories[0]?.id ?? 0,
      brand: p.brand,
      partNumber: p.partNumber,
      oemNumber: p.oemNumber,
      stockQuantity: p.stockQuantity,
      isActive: p.isActive,
      isOil: p.isOil,
      oilViscosity: p.oilViscosity,
      oilPackageSize: p.oilPackageSize,
      featured: p.featured,
      specifications: p.specifications,
      ...overrides
    };
  }

  openCreateProduct(): void {
    if (!this.isApproved) return;
    this.editingProductId = null;
    this.productForm = this.emptyProductForm();
    this.productForm.categoryId = this.categories[0]?.id ?? 0;
    this.productError = '';
    this.showProductForm = true;
  }

  openEditProduct(p: Product): void {
    if (!this.isApproved) return;
    this.editingProductId = p.id;
    const req = this.toProductRequest(p);
    this.productForm = {
      ...req,
      nameAr: req.nameAr || '',
      description: req.description || '',
      imageUrl: req.imageUrl || '',
      brand: req.brand || '',
      partNumber: req.partNumber || '',
      oemNumber: req.oemNumber || '',
      isOil: !!req.isOil,
      oilViscosity: req.oilViscosity || '',
      oilPackageSize: req.oilPackageSize || ''
    };
    this.productError = '';
    this.showProductForm = true;
  }

  closeProductForm(): void {
    this.showProductForm = false;
    this.editingProductId = null;
    this.productError = '';
  }

  saveProduct(): void {
    if (!this.isApproved) return;
    const f = this.productForm;
    const name = (f.name || '').trim();
    const nameAr = (f.nameAr || '').trim();
    if (!name && !nameAr) {
      this.productError = 'يرجى إدخال اسم المنتج';
      return;
    }
    if (!f.categoryId) {
      this.productError = 'يرجى اختيار التصنيف';
      return;
    }
    if (f.price == null || f.price < 0 || f.stockQuantity == null || f.stockQuantity < 0) {
      this.productError = 'السعر والمخزون يجب أن يكونا أرقاماً موجبة';
      return;
    }

    const req: ProductRequest = {
      ...f,
      name: name || nameAr,
      nameAr: nameAr || undefined,
      description: f.description?.trim() || undefined,
      imageUrl: f.imageUrl?.trim() || undefined,
      brand: f.brand?.trim() || undefined,
      partNumber: f.partNumber?.trim() || undefined,
      oemNumber: f.oemNumber?.trim() || undefined,
      isOil: !!f.isOil,
      oilViscosity: f.isOil ? (f.oilViscosity?.trim() || undefined) : undefined,
      oilPackageSize: f.isOil ? (f.oilPackageSize?.trim() || undefined) : undefined,
      isActive: f.isActive ?? true
    };

    const editing = this.editingProductId;
    const call = editing
      ? this.vendorService.updateProduct(editing, req)
      : this.vendorService.createProduct(req);

    this.savingProduct = true;
    call.subscribe({
      next: () => {
        this.savingProduct = false;
        this.closeProductForm();
        this.systemMessage = editing ? 'تم تعديل المنتج بنجاح' : 'تمت إضافة المنتج بنجاح';
        this.loadProducts();
      },
      error: err => {
        this.savingProduct = false;
        this.productError = err.error?.message || (editing ? 'تعذر تعديل المنتج' : 'تعذر إضافة المنتج');
        this.cdr.markForCheck();
      }
    });
  }

  adjustStock(p: Product, delta: number): void {
    if (!this.isApproved) return;
    const newQty = Math.max(0, p.stockQuantity + delta);
    if (newQty === p.stockQuantity) return;
    this.vendorService.updateProduct(p.id, this.toProductRequest(p, { stockQuantity: newQty })).subscribe({
      next: res => this.replaceProduct(p, res.data ?? { ...p, stockQuantity: newQty }),
      error: err => this.showError(err, 'تعذر تحديث المخزون')
    });
  }

  toggleActive(p: Product): void {
    if (!this.isApproved) return;
    const isActive = !p.isActive;
    this.vendorService.updateProduct(p.id, this.toProductRequest(p, { isActive })).subscribe({
      next: res => this.replaceProduct(p, res.data ?? { ...p, isActive }),
      error: err => this.showError(err, 'تعذر تغيير حالة المنتج')
    });
  }

  deleteProduct(p: Product): void {
    if (!this.isApproved) return;
    if (!confirm('هل أنت متأكد من حذف هذا المنتج نهائياً؟')) return;
    this.vendorService.deleteProduct(p.id).subscribe({
      next: () => {
        this.products = this.products.filter(x => x.id !== p.id);
        this.systemMessage = 'تم حذف المنتج';
        this.cdr.markForCheck();
      },
      error: err => this.showError(err, 'تعذر حذف المنتج')
    });
  }

  private replaceProduct(old: Product, updated: Product): void {
    this.products = this.products.map(x => (x.id === old.id ? updated : x));
    this.cdr.markForCheck();
  }

  // --- Orders ---
  /** Only the items this vendor sells. Falls back to all items until the profile loads. */
  getMyItems(order: Order): OrderItem[] {
    const items = order.items || [];
    if (!this.vendor) return items;
    return items.filter(i => i.vendorId === this.vendor!.id);
  }

  getOrderVendorTotal(order: Order): number {
    return this.getMyItems(order).reduce((sum, i) => sum + (i.totalPrice || 0), 0);
  }

  updateItemStatus(order: Order, item: OrderItem, status: VendorOrderItemStatus): void {
    if (!item.id || status === (item.fulfillmentStatus || 'PENDING')) return;
    const itemId = item.id;
    this.updatingItemId = itemId;
    this.vendorService.updateOrderItemStatus(order.id, itemId, status).subscribe({
      next: res => {
        this.updatingItemId = null;
        if (res.data) {
          this.orders = this.orders.map(o => (o.id === order.id ? res.data : o));
        } else {
          item.fulfillmentStatus = status;
        }
        this.systemMessage = 'تم تحديث حالة العنصر';
        this.cdr.markForCheck();
      },
      error: err => {
        this.updatingItemId = null;
        this.showError(err, 'تعذر تحديث حالة العنصر');
        // Reload so the dropdown reverts to the status stored on the server.
        this.loadOrders();
      }
    });
  }

  // --- Stats ---
  private allMyItems(): OrderItem[] {
    return this.orders.flatMap(o => this.getMyItems(o));
  }

  getPendingItemsCount(): number {
    return this.allMyItems().filter(i => (i.fulfillmentStatus || 'PENDING') === 'PENDING').length;
  }

  getDeliveredRevenue(): number {
    return this.allMyItems()
      .filter(i => i.fulfillmentStatus === 'DELIVERED')
      .reduce((sum, i) => sum + (i.totalPrice || 0), 0);
  }

  // --- Labels ---
  getVendorStatusLabel(status: VendorStatus): string {
    switch (status) {
      case 'APPROVED': return 'معتمد';
      case 'PENDING': return 'قيد المراجعة';
      case 'SUSPENDED': return 'موقوف';
      default: return status;
    }
  }

  getItemStatusLabel(status: VendorOrderItemStatus): string {
    switch (status) {
      case 'PENDING': return 'قيد الانتظار';
      case 'CONFIRMED': return 'مؤكد';
      case 'SHIPPED': return 'تم الشحن';
      case 'DELIVERED': return 'تم التسليم';
      case 'CANCELLED': return 'ملغي';
      default: return status;
    }
  }

  private showError(err: any, fallback: string): void {
    this.errorMessage = err?.error?.message || fallback;
    this.cdr.markForCheck();
  }
}
