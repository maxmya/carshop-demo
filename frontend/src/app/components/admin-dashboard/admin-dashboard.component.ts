import { Component, OnInit, inject, ChangeDetectorRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { OrderService } from '../../core/services/order.service';
import { MaintenanceService } from '../../core/services/maintenance.service';
import { AdminService, AdminVendorSummary } from '../../core/services/admin.service';
import { VendorStatus } from '../../core/models/vendor.model';
import { AuthService } from '../../core/services/auth.service';
import { Product, Category, ProductRequest } from '../../core/models/product.model';
import { Order, OrderStatus } from '../../core/models/order.model';
import { MaintenanceServiceType, MaintenanceRecordRequest, OilChangeRecordRequest } from '../../core/models/maintenance.model';
import { CustomerSummary, CustomerOverview, AdminVehicleSummary } from '../../core/models/admin.models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-portal-wrapper">
      <!-- Admin Management Header & System Bar -->
      <header class="admin-topbar">
        <div class="container topbar-inner">
          <div class="admin-brand">
            <span class="admin-badge">ADMIN</span>
            <div class="brand-titles">
              <h2>لوحة إدارة المتجر والورشة</h2>
              <span class="brand-caption">النظام الداخلي لإدارة المنتجات، العملاء، الصيانات، والطلبات</span>
            </div>
          </div>
        </div>
      </header>

      <!-- Admin Navigation Tabs (Strict 6-Section Scope) -->
      <nav class="admin-nav-tabs">
        <div class="container nav-tabs-inner">
          <button
            type="button"
            class="tab-btn"
            [class.active]="activeTab === 'dashboard'"
            (click)="activeTab = 'dashboard'"
          >
            📊 لوحة المؤشرات
          </button>
          <button
            type="button"
            class="tab-btn"
            [class.active]="activeTab === 'products'"
            (click)="activeTab = 'products'"
          >
            📦 المنتجات والأسعار
          </button>
          <button
            type="button"
            class="tab-btn"
            [class.active]="activeTab === 'customers'"
            (click)="activeTab = 'customers'"
          >
            👥 سجل العملاء (360°)
          </button>
          <button
            type="button"
            class="tab-btn"
            [class.active]="activeTab === 'vehicles'"
            (click)="activeTab = 'vehicles'"
          >
            🚗 المركبات والصيانة
          </button>
          <button
            type="button"
            class="tab-btn"
            [class.active]="activeTab === 'orders'"
            (click)="activeTab = 'orders'"
          >
            🛒 إدارة الطلبات
            <span class="nav-counter" *ngIf="getPendingOrdersCount() > 0">
              {{ getPendingOrdersCount() }}
            </span>
          </button>
          <button
            type="button"
            class="tab-btn"
            [class.active]="activeTab === 'vendors'"
            (click)="activeTab = 'vendors'"
          >
            🏪 Vendors / التجار
            <span class="nav-counter" *ngIf="getVendorCountByStatus('PENDING') > 0">
              {{ getVendorCountByStatus('PENDING') }}
            </span>
          </button>
          <button
            type="button"
            class="tab-btn"
            [class.active]="activeTab === 'settings'"
            (click)="activeTab = 'settings'"
          >
            ⚙️ إعدادات الخدمات
          </button>
        </div>
      </nav>

      <!-- Main Portal Content -->
      <main class="container admin-content">
        <!-- Notification / Sweep Alert -->
        <div class="alert-banner success" *ngIf="systemMessage">
          <span>{{ systemMessage }}</span>
          <button type="button" class="alert-close" (click)="systemMessage = ''">&times;</button>
        </div>

        <!-- =========================================================================
             SECTION 1: DASHBOARD (Operational Stats & Real Data Only)
             ========================================================================= -->
        <section *ngIf="activeTab === 'dashboard'" class="tab-panel">
          <div class="panel-header">
            <div>
              <h3>نظرة عامة على سير العمل اليومي</h3>
              <p class="panel-sub">مؤشرات تشغيلية حقيقية مستمدة مباشرة من قاعدة البيانات</p>
            </div>
            <div class="panel-actions">
              <button type="button" class="btn btn-secondary btn-sm" (click)="loadAllData()">
                🔄 تحديث البيانات
              </button>
            </div>
          </div>

          <!-- Real KPI Cards Grid -->
          <div class="kpi-grid">
            <div class="kpi-card highlight-gold" (click)="activeTab = 'orders'">
              <div class="kpi-icon">⏳</div>
              <div class="kpi-body">
                <span class="kpi-val">{{ getPendingOrdersCount() }}</span>
                <span class="kpi-lbl">طلبات بانتظار التأكيد</span>
              </div>
            </div>

            <div class="kpi-card" (click)="activeTab = 'orders'">
              <div class="kpi-icon">📅</div>
              <div class="kpi-body">
                <span class="kpi-val">{{ getTodayOrdersCount() }}</span>
                <span class="kpi-lbl">طلبات سُجلت اليوم</span>
              </div>
            </div>

            <div class="kpi-card" (click)="activeTab = 'vehicles'">
              <div class="kpi-icon">🛢️</div>
              <div class="kpi-body">
                <span class="kpi-val">{{ getDueVehiclesCount() }}</span>
                <span class="kpi-lbl">صيانات وزيوت مستحقة</span>
              </div>
            </div>

            <div class="kpi-card" (click)="activeTab = 'customers'">
              <div class="kpi-icon">👥</div>
              <div class="kpi-body">
                <span class="kpi-val">{{ customers.length }}</span>
                <span class="kpi-lbl">إجمالي العملاء المسجلين</span>
              </div>
            </div>

            <div class="kpi-card" (click)="activeTab = 'products'">
              <div class="kpi-icon">📦</div>
              <div class="kpi-body">
                <span class="kpi-val">{{ products.length }}</span>
                <span class="kpi-lbl">منتجات مسجلة بالمخزن</span>
              </div>
            </div>
          </div>

          <!-- Operational Shortcuts -->
          <div class="quick-actions-bar">
            <h4>إجراءات سريعة:</h4>
            <div class="actions-group">
              <button type="button" class="btn btn-primary btn-sm" (click)="openAddProductModal()">
                + إضافة منتج جديد
              </button>
              <button type="button" class="btn btn-secondary btn-sm" (click)="openAdminOilChangeModal()">
                + تسجيل تغيير زيت لعميل
              </button>
              <button type="button" class="btn btn-secondary btn-sm" (click)="openAdminMaintenanceModal()">
                + تسجيل صيانة دورية
              </button>
              <button type="button" class="btn btn-secondary btn-sm" (click)="triggerReminderSweep()">
                ⚡ فحص تنبيهات الصيانة
              </button>
            </div>
          </div>

          <!-- Recent Orders Stream -->
          <div class="dashboard-section card">
            <div class="section-top">
              <h4>أحدث طلبات الشراء الواردة</h4>
              <button type="button" class="btn btn-secondary btn-sm" (click)="activeTab = 'orders'">
                عرض جميع الطلبات ({{ orders.length }})
              </button>
            </div>

            <div *ngIf="orders.length === 0" class="empty-state">
              <p>لا توجد طلبات مسجلة بعد في النظام.</p>
            </div>

            <div class="table-responsive" *ngIf="orders.length > 0">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>رقم الطلب</th>
                    <th>العميل</th>
                    <th>الهاتف</th>
                    <th>التاريخ والوقت</th>
                    <th>الإجمالي</th>
                    <th>الحالة</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let ord of orders.slice(0, 5)">
                    <td class="font-mono"><strong>{{ ord.orderNumber }}</strong></td>
                    <td>{{ ord.customerName }}</td>
                    <td dir="ltr" class="text-right">{{ ord.customerPhone }}</td>
                    <td class="text-muted font-sm">{{ formatDateTime(ord.createdAt) }}</td>
                    <td class="price-val">{{ ord.totalAmount }} ج.م</td>
                    <td>
                      <span class="status-pill" [class]="ord.status.toLowerCase()">
                        {{ translateStatus(ord.status) }}
                      </span>
                    </td>
                    <td>
                      <button type="button" class="btn btn-secondary btn-sm" (click)="openOrderDetails(ord)">
                        معاينة
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- =========================================================================
             SECTION 2: PRODUCTS & PRICING (Inventory & Price Control)
             ========================================================================= -->
        <section *ngIf="activeTab === 'products'" class="tab-panel">
          <div class="panel-header">
            <div>
              <h3>إدارة المنتجات، الأسعار، والمخزون</h3>
              <p class="panel-sub">إضافة وتعديل المنتجات، ضبط الأسعار بالجنيه المصري، وتعطيل/تفعيل التوفر</p>
            </div>
            <div class="panel-actions">
              <button type="button" class="btn btn-secondary btn-sm" (click)="showCategoryModal = true">
                📂 إدارة الأقسام
              </button>
              <button type="button" class="btn btn-primary btn-sm" (click)="openAddProductModal()">
                + إضافة منتج جديد
              </button>
            </div>
          </div>

          <!-- Product Filters -->
          <div class="filters-bar card">
            <input
              type="text"
              class="form-control filter-search"
              [(ngModel)]="productSearch"
              placeholder="ابحث باسم المنتج، رقم القطعة، أو الماركة..."
            />
            <select class="form-control filter-select" [(ngModel)]="productCategoryFilter">
              <option value="">جميع الأقسام ({{ products.length }})</option>
              <option *ngFor="let cat of categories" [value]="cat.id">
                {{ cat.nameAr || cat.name }}
              </option>
            </select>
          </div>

          <!-- Products Table -->
          <div class="card table-container">
            <div *ngIf="filteredProducts.length === 0" class="empty-state">
              <p>لا توجد منتجات مطابقة لخيارات البحث.</p>
            </div>

            <div class="table-responsive" *ngIf="filteredProducts.length > 0">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>المنتج</th>
                    <th>القسم والماركة</th>
                    <th>التاجر</th>
                    <th>رقم القطعة / OEM</th>
                    <th>السعر (ج.م)</th>
                    <th>المخزون</th>
                    <th>نوع الصنف</th>
                    <th>الحالة</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let p of filteredProducts" [class.disabled-row]="!p.isActive">
                    <td>
                      <div class="prod-cell">
                        <strong class="prod-title">{{ p.nameAr || p.name }}</strong>
                        <span class="prod-en" *ngIf="p.nameAr">{{ p.name }}</span>
                      </div>
                    </td>
                    <td>
                      <div class="prod-cat-brand">
                        <span class="badge badge-gold">{{ p.categoryName || 'عام' }}</span>
                        <span class="brand-tag" *ngIf="p.brand">{{ p.brand }}</span>
                      </div>
                    </td>
                    <td class="vendor-cell">
                      <span class="badge badge-blue" *ngIf="p.vendorName">🏪 {{ p.vendorName }}</span>
                      <span class="badge badge-secondary" *ngIf="!p.vendorName">{{ houseStoreLabel }}</span>
                    </td>
                    <td class="font-mono font-sm">
                      <div>{{ p.partNumber || '-' }}</div>
                      <div class="text-muted" *ngIf="p.oemNumber">OEM: {{ p.oemNumber }}</div>
                    </td>
                    <td class="price-val">
                      {{ p.price }} ج.م
                    </td>
                    <td>
                      <div class="stock-control">
                        <button type="button" class="stock-btn" (click)="adjustStock(p, -1)" [disabled]="p.stockQuantity <= 0">-</button>
                        <span class="stock-qty" [class.low-stock]="p.stockQuantity <= 3">{{ p.stockQuantity }}</span>
                        <button type="button" class="stock-btn" (click)="adjustStock(p, 1)">+</button>
                      </div>
                    </td>
                    <td>
                      <span class="badge badge-blue" *ngIf="p.isOil">
                        🛢️ زيت ({{ p.oilViscosity || 'قياسي' }})
                      </span>
                      <span class="badge badge-secondary" *ngIf="!p.isOil">
                        ⚙️ قطعة غيار
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        class="toggle-status-btn"
                        [class.active]="p.isActive"
                        (click)="toggleProductActive(p)"
                      >
                        {{ p.isActive ? 'متاح للطلب' : 'معطل' }}
                      </button>
                    </td>
                    <td>
                      <div class="row-actions">
                        <button type="button" class="btn btn-secondary btn-sm" (click)="openEditProductModal(p)">
                          تعديل
                        </button>
                        <button type="button" class="btn btn-danger btn-sm" (click)="deleteProduct(p.id)">
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- =========================================================================
             SECTION 3: CUSTOMERS & 360° PROFILES
             ========================================================================= -->
        <section *ngIf="activeTab === 'customers'" class="tab-panel">
          <div class="panel-header">
            <div>
              <h3>سجل العملاء والملفات الشاملة (360°)</h3>
              <p class="panel-sub">استعراض جميع عملاء المتجر، سياراتهم المسجلة، وسجل طلباتهم وصياناتهم</p>
            </div>
            <div class="panel-actions">
              <button type="button" class="btn btn-secondary btn-sm" (click)="loadCustomers()">
                🔄 تحديث العملاء
              </button>
            </div>
          </div>

          <!-- Customer Filter -->
          <div class="filters-bar card">
            <input
              type="text"
              class="form-control filter-search"
              [(ngModel)]="customerSearch"
              placeholder="ابحث بالاسم، رقم الهاتف، أو اسم المستخدم..."
            />
          </div>

          <!-- Customers Table -->
          <div class="card table-container">
            <div *ngIf="filteredCustomers.length === 0" class="empty-state">
              <p>لا يوجد عملاء مسجلون يطابقون البحث.</p>
            </div>

            <div class="table-responsive" *ngIf="filteredCustomers.length > 0">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>اسم العميل</th>
                    <th>رقم الهاتف</th>
                    <th>البريد الإلكتروني</th>
                    <th>تاريخ التسجيل</th>
                    <th>الطلبات</th>
                    <th>إجمالي المشتريات</th>
                    <th>السيارات</th>
                    <th>آخر طلب</th>
                    <th>الملف الشامل</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let c of filteredCustomers">
                    <td>
                      <strong>{{ c.fullName || c.username }}</strong>
                      <div class="text-muted font-sm" *ngIf="c.fullName">({{ c.username }})</div>
                    </td>
                    <td dir="ltr" class="text-right">{{ c.phone || '-' }}</td>
                    <td dir="ltr" class="text-right font-sm">{{ c.email }}</td>
                    <td class="text-muted font-sm">{{ formatDate(c.createdAt) }}</td>
                    <td><strong>{{ c.ordersCount }}</strong></td>
                    <td class="price-val">{{ c.totalSpent }} ج.م</td>
                    <td>
                      <span class="badge badge-gold">{{ c.vehiclesCount }} سيارات</span>
                    </td>
                    <td class="text-muted font-sm">{{ c.lastOrderDate ? formatDate(c.lastOrderDate) : '-' }}</td>
                    <td>
                      <button type="button" class="btn btn-primary btn-sm" (click)="openCustomerOverview(c.id)">
                        🔍 فتح الملف 360°
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- =========================================================================
             SECTION 4: VEHICLES & MAINTENANCE (Shop-wide Tracker)
             ========================================================================= -->
        <section *ngIf="activeTab === 'vehicles'" class="tab-panel">
          <div class="panel-header">
            <div>
              <h3>سجل المركبات وجدول الصيانات وتغيير الزيوت</h3>
              <p class="panel-sub">متابعة أسطول سيارات العملاء ومواعيد استحقاق تغيير الزيت والصيانة الدورية</p>
            </div>
            <div class="panel-actions">
              <button type="button" class="btn btn-secondary btn-sm" (click)="openAdminOilChangeModal()">
                🛢️ تسجيل تغيير زيت
              </button>
              <button type="button" class="btn btn-primary btn-sm" (click)="openAdminMaintenanceModal()">
                ⚙️ تسجيل صيانة دورية
              </button>
            </div>
          </div>

          <!-- Vehicles Filter & View Switcher -->
          <div class="filters-bar card">
            <input
              type="text"
              class="form-control filter-search"
              [(ngModel)]="vehicleSearch"
              placeholder="ابحث باسم المالك، ماركة السيارة، أو رقم اللوحة..."
            />
            <div class="filter-toggle-group">
              <button
                type="button"
                class="btn btn-sm"
                [class.btn-primary]="vehicleFilterMode === 'all'"
                [class.btn-secondary]="vehicleFilterMode !== 'all'"
                (click)="vehicleFilterMode = 'all'"
              >
                جميع المركبات ({{ shopVehicles.length }})
              </button>
              <button
                type="button"
                class="btn btn-sm"
                [class.btn-primary]="vehicleFilterMode === 'due'"
                [class.btn-secondary]="vehicleFilterMode !== 'due'"
                (click)="vehicleFilterMode = 'due'"
              >
                مستحقة قريباً أو متأخرة
              </button>
            </div>
          </div>

          <!-- Shop Vehicles Table -->
          <div class="card table-container">
            <div *ngIf="filteredVehicles.length === 0" class="empty-state">
              <p>لا توجد مركبات مسجلة تطابق التصفية الحالية.</p>
            </div>

            <div class="table-responsive" *ngIf="filteredVehicles.length > 0">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>المركبة</th>
                    <th>مالك المركبة</th>
                    <th>رقم اللوحة</th>
                    <th>العداد الحالي</th>
                    <th>آخر تغيير زيت</th>
                    <th>استحقاق الزيت القادم</th>
                    <th>آخر صيانة دورية</th>
                    <th>استحقاق الصيانة القادم</th>
                    <th>إجراء صيانة</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let sv of filteredVehicles">
                    <td>
                      <strong>{{ sv.vehicle.make }} {{ sv.vehicle.model }}</strong>
                      <span class="text-muted font-sm">({{ sv.vehicle.modelYear }})</span>
                    </td>
                    <td>
                      <div>{{ sv.customerName }}</div>
                      <div dir="ltr" class="text-right text-muted font-sm">{{ sv.customerPhone }}</div>
                    </td>
                    <td>
                      <span class="plate-badge">{{ sv.vehicle.plateNumber || '-' }}</span>
                    </td>
                    <td class="font-mono">
                      <strong>{{ sv.vehicle.currentMileage ? (sv.vehicle.currentMileage + ' كم') : '-' }}</strong>
                    </td>
                    <td class="text-muted font-sm">{{ sv.lastOilChangeDate ? formatDate(sv.lastOilChangeDate) : '-' }}</td>
                    <td>
                      <div *ngIf="sv.nextOilChangeDate || sv.nextOilChangeMileage">
                        <span class="text-gold font-sm">{{ sv.nextOilChangeDate ? formatDate(sv.nextOilChangeDate) : '' }}</span>
                        <div class="font-mono font-sm" *ngIf="sv.nextOilChangeMileage">عند {{ sv.nextOilChangeMileage }} كم</div>
                      </div>
                      <span *ngIf="!sv.nextOilChangeDate && !sv.nextOilChangeMileage" class="text-muted">-</span>
                    </td>
                    <td class="text-muted font-sm">{{ sv.lastMaintenanceDate ? formatDate(sv.lastMaintenanceDate) : '-' }}</td>
                    <td>
                      <span class="text-blue font-sm" *ngIf="sv.nextMaintenanceDate">{{ formatDate(sv.nextMaintenanceDate) }}</span>
                      <span *ngIf="!sv.nextMaintenanceDate" class="text-muted">-</span>
                    </td>
                    <td>
                      <div class="row-actions">
                        <button type="button" class="btn btn-secondary btn-sm" (click)="openQuickOilForVehicle(sv)">
                          🛢️ زيت
                        </button>
                        <button type="button" class="btn btn-secondary btn-sm" (click)="openQuickMaintForVehicle(sv)">
                          ⚙️ صيانة
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- =========================================================================
             SECTION 5: ORDERS (Lifecycle & Order Inspector)
             ========================================================================= -->
        <section *ngIf="activeTab === 'orders'" class="tab-panel">
          <div class="panel-header">
            <div>
              <h3>إدارة ومتابعة طلبات الشراء (الدفع عند الاستلام)</h3>
              <p class="panel-sub">تأكيد وتجهيز الطلبات، تحديث الحالات، وتفاصيل عناوين التوصيل والأصناف</p>
            </div>
            <div class="panel-actions">
              <button type="button" class="btn btn-secondary btn-sm" (click)="loadOrders()">
                🔄 تحديث الطلبات
              </button>
            </div>
          </div>

          <!-- Order Status & Search Filters -->
          <div class="filters-bar card">
            <input
              type="text"
              class="form-control filter-search"
              [(ngModel)]="orderSearch"
              placeholder="ابحث برقم الطلب، اسم العميل، أو رقم الهاتف..."
            />
            <select class="form-control filter-select" [(ngModel)]="orderStatusFilter">
              <option value="">جميع الحالات ({{ orders.length }})</option>
              <option value="PENDING">قيد الانتظار (Pending)</option>
              <option value="CONFIRMED">مؤكد (Confirmed)</option>
              <option value="PREPARING">قيد التجهيز (Preparing)</option>
              <option value="COMPLETED">مكتمل ومستلم (Completed)</option>
              <option value="CANCELLED">ملغي (Cancelled)</option>
            </select>
          </div>

          <!-- Orders Table -->
          <div class="card table-container">
            <div *ngIf="filteredOrders.length === 0" class="empty-state">
              <p>لا توجد طلبات مطابقة للبحث أو التصفية الحالية.</p>
            </div>

            <div class="table-responsive" *ngIf="filteredOrders.length > 0">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>رقم الطلب</th>
                    <th>العميل</th>
                    <th>الهاتف</th>
                    <th>تاريخ ووقت الطلب</th>
                    <th>التجار</th>
                    <th>الأصناف</th>
                    <th>الإجمالي</th>
                    <th>طريقة الدفع</th>
                    <th>الحالة</th>
                    <th>تفاصيل</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let ord of filteredOrders">
                    <td class="font-mono"><strong>{{ ord.orderNumber }}</strong></td>
                    <td>{{ ord.customerName }}</td>
                    <td dir="ltr" class="text-right">{{ ord.customerPhone }}</td>
                    <td class="text-muted font-sm">{{ formatDateTime(ord.createdAt) }}</td>
                    <td class="vendor-cell">
                      <span class="badge badge-blue" *ngFor="let vn of getOrderVendorNames(ord)">{{ vn }}</span>
                    </td>
                    <td>
                      <span class="badge badge-secondary">{{ ord.items?.length || 1 }} أصناف</span>
                    </td>
                    <td class="price-val">{{ ord.totalAmount }} ج.م</td>
                    <td>
                      <span class="badge badge-gold">كاش عند الاستلام</span>
                    </td>
                    <td>
                      <span class="status-pill" [class]="ord.status.toLowerCase()">
                        {{ translateStatus(ord.status) }}
                      </span>
                    </td>
                    <td>
                      <button type="button" class="btn btn-primary btn-sm" (click)="openOrderDetails(ord)">
                        🔍 فحص وتحديث
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- =========================================================================
             SECTION 5b: VENDORS (Marketplace Sellers Approval & Suspension)
             ========================================================================= -->
        <section *ngIf="activeTab === 'vendors'" class="tab-panel">
          <div class="panel-header">
            <div>
              <h3>إدارة التجار والبائعين (Vendors)</h3>
              <p class="panel-sub">مراجعة طلبات انضمام التجار، اعتمادهم أو إيقافهم، ومتابعة منتجاتهم وطلباتهم</p>
            </div>
            <div class="panel-actions">
              <button type="button" class="btn btn-secondary btn-sm" (click)="loadVendors()">
                🔄 تحديث التجار
              </button>
            </div>
          </div>

          <!-- Vendor Status & Search Filters -->
          <div class="filters-bar card">
            <input
              type="text"
              class="form-control filter-search"
              [(ngModel)]="vendorSearch"
              placeholder="ابحث باسم المتجر، اسم المستخدم، أو رقم الهاتف..."
            />
            <select class="form-control filter-select vendor-status-filter" [(ngModel)]="vendorStatusFilter">
              <option value="">جميع الحالات ({{ vendors.length }})</option>
              <option value="PENDING">بانتظار الاعتماد ({{ getVendorCountByStatus('PENDING') }})</option>
              <option value="APPROVED">معتمد ({{ getVendorCountByStatus('APPROVED') }})</option>
              <option value="SUSPENDED">موقوف ({{ getVendorCountByStatus('SUSPENDED') }})</option>
            </select>
          </div>

          <!-- Vendors Table -->
          <div class="card table-container">
            <div *ngIf="filteredVendors.length === 0" class="empty-state">
              <p>لا يوجد تجار مطابقون للبحث أو التصفية الحالية.</p>
            </div>

            <div class="table-responsive" *ngIf="filteredVendors.length > 0">
              <table class="data-table vendors-table">
                <thead>
                  <tr>
                    <th>المتجر</th>
                    <th>صاحب الحساب</th>
                    <th>الهاتف</th>
                    <th>تاريخ التسجيل</th>
                    <th>المنتجات</th>
                    <th>الطلبات</th>
                    <th>الحالة</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let v of filteredVendors" [class.disabled-row]="v.status === 'SUSPENDED'">
                    <td>
                      <div class="prod-cell">
                        <strong class="prod-title">{{ v.storeNameAr || v.storeName }}</strong>
                        <span class="prod-en" *ngIf="v.storeNameAr">{{ v.storeName }}</span>
                      </div>
                    </td>
                    <td>
                      <div>{{ v.ownerUsername || '-' }}</div>
                      <div class="text-muted font-sm" dir="ltr" *ngIf="v.ownerEmail">{{ v.ownerEmail }}</div>
                    </td>
                    <td dir="ltr" class="text-right">{{ v.phone || '-' }}</td>
                    <td class="text-muted font-sm">{{ formatDate(v.createdAt) }}</td>
                    <td><strong class="vendor-product-count">{{ v.productCount || 0 }}</strong></td>
                    <td><strong class="vendor-order-count">{{ v.orderCount || 0 }}</strong></td>
                    <td>
                      <span class="status-pill vendor-{{ v.status.toLowerCase() }}">
                        {{ translateVendorStatus(v.status) }}
                      </span>
                    </td>
                    <td>
                      <div class="row-actions">
                        <button
                          type="button"
                          class="btn btn-primary btn-sm vendor-approve-btn"
                          *ngIf="v.status !== 'APPROVED'"
                          [disabled]="vendorUpdatingId === v.id"
                          (click)="setVendorStatus(v, 'APPROVED')"
                        >
                          ✔ اعتماد
                        </button>
                        <button
                          type="button"
                          class="btn btn-danger btn-sm vendor-suspend-btn"
                          *ngIf="v.status !== 'SUSPENDED'"
                          [disabled]="vendorUpdatingId === v.id"
                          (click)="setVendorStatus(v, 'SUSPENDED')"
                        >
                          ⛔ إيقاف
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- =========================================================================
             SECTION 6: SETTINGS (Service Types & Triggers)
             ========================================================================= -->
        <section *ngIf="activeTab === 'settings'" class="tab-panel">
          <div class="panel-header">
            <div>
              <h3>إعدادات النظام وأنواع الخدمات الدورية</h3>
              <p class="panel-sub">تحديد فترات التنبيه التلقائي للصيانات بالأيام والكيلومترات</p>
            </div>
            <div class="panel-actions">
              <button type="button" class="btn btn-secondary btn-sm" (click)="triggerReminderSweep()">
                ⚡ تشغيل فحص التنبيهات يدوياً
              </button>
              <button type="button" class="btn btn-primary btn-sm" (click)="openAddServiceTypeModal()">
                + إضافة نوع صيانة دورية
              </button>
            </div>
          </div>

          <!-- Service Types Table -->
          <div class="card table-container">
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>اسم الخدمة (عربي)</th>
                    <th>الاسم بالإنجليزية</th>
                    <th>الفاصل الزمني (أيام)</th>
                    <th>فاصل العداد (كم)</th>
                    <th>الحالة</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let st of serviceTypes">
                    <td><strong>{{ st.nameAr || st.name }}</strong></td>
                    <td class="text-muted">{{ st.name }}</td>
                    <td class="font-mono">{{ st.defaultIntervalDays || 180 }} يوم ({{ Math.round((st.defaultIntervalDays || 180) / 30) }} شهر)</td>
                    <td class="font-mono"><strong>{{ st.defaultIntervalKm || st.defaultIntervalMileage || 10000 }} كم</strong></td>
                    <td>
                      <span class="badge" [class.badge-success]="st.isActive" [class.badge-secondary]="!st.isActive">
                        {{ st.isActive ? 'مفعل' : 'معطل' }}
                      </span>
                    </td>
                    <td>
                      <button type="button" class="btn btn-secondary btn-sm" (click)="openEditServiceTypeModal(st)">
                        تعديل
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      <!-- =========================================================================
           MODALS (All Solid Surface Opaque Backgrounds with 2rem Padding)
           ========================================================================= -->

      <!-- Modal 1: Customer 360° Overview Drawer -->
      <div class="modal-backdrop" *ngIf="showCustomerModal" (click)="showCustomerModal = false">
        <div class="modal-dialog customer-360-dialog" (click)="$event.stopPropagation()">
          <div class="modal-header-row">
            <div>
              <h3 class="modal-title">ملف العميل الشامل (360°)</h3>
              <span class="modal-sub" *ngIf="selectedCustomerOverview?.customer as cust">
                {{ cust.fullName || cust.username }} | {{ cust.phone || '-' }} | {{ cust.email }}
              </span>
            </div>
            <button type="button" class="btn-close" (click)="showCustomerModal = false">&times;</button>
          </div>

          <div *ngIf="selectedCustomerOverview" class="customer-profile-content">
            <!-- Customer Stats Overview -->
            <div class="profile-stats-row">
              <div class="stat-box">
                <span class="stat-num">{{ selectedCustomerOverview.orders?.length || 0 }}</span>
                <span class="stat-label">إجمالي الطلبات</span>
              </div>
              <div class="stat-box">
                <span class="stat-num price-color">{{ selectedCustomerOverview.customer.totalSpent || 0 }} ج.م</span>
                <span class="stat-label">إجمالي المشتريات</span>
              </div>
              <div class="stat-box">
                <span class="stat-num">{{ selectedCustomerOverview.vehicles?.length || 0 }}</span>
                <span class="stat-label">السيارات المسجلة</span>
              </div>
            </div>

            <!-- Customer Vehicles -->
            <div class="drawer-sub-section">
              <h4>🚗 مركبات العميل</h4>
              <div *ngIf="!selectedCustomerOverview.vehicles?.length" class="empty-sub">
                لا توجد سيارات مسجلة لهذا العميل.
              </div>
              <div class="drawer-cards-list" *ngIf="selectedCustomerOverview.vehicles?.length">
                <div class="drawer-card" *ngFor="let v of selectedCustomerOverview.vehicles">
                  <div class="dc-header">
                    <strong>{{ v.make }} {{ v.model }} ({{ v.modelYear }})</strong>
                    <span class="plate-badge">{{ v.plateNumber || 'بدون لوحة' }}</span>
                  </div>
                  <div class="dc-body">
                    <span>العداد الحالي: <strong>{{ v.currentMileage || 0 }} كم</strong></span>
                    <span *ngIf="v.nickname">الاسم المستعار: {{ v.nickname }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Customer Recent Orders -->
            <div class="drawer-sub-section">
              <h4>🛒 سجل طلبات ومشتريات العميل</h4>
              <div *ngIf="!selectedCustomerOverview.orders?.length" class="empty-sub">
                لا توجد طلبات سابقة لهذا العميل.
              </div>
              <div class="drawer-cards-list" *ngIf="selectedCustomerOverview.orders?.length">
                <div class="drawer-card" *ngFor="let o of selectedCustomerOverview.orders">
                  <div class="dc-header">
                    <span class="font-mono"><strong>{{ o.orderNumber }}</strong></span>
                    <span class="status-pill" [class]="o.status.toLowerCase()">{{ translateStatus(o.status) }}</span>
                  </div>
                  <div class="dc-body">
                    <span>{{ formatDateTime(o.createdAt) }}</span>
                    <span class="price-val">{{ o.totalAmount }} ج.م</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-buttons">
            <button type="button" class="btn btn-secondary" (click)="showCustomerModal = false">إغلاق</button>
          </div>
        </div>
      </div>

      <!-- Modal 2: Order Detail & Status Inspector -->
      <div class="modal-backdrop" *ngIf="showOrderModal" (click)="showOrderModal = false">
        <div class="modal-dialog order-detail-dialog" (click)="$event.stopPropagation()">
          <div class="modal-header-row">
            <div>
              <h3 class="modal-title">تفاصيل الطلب: {{ selectedOrder?.orderNumber }}</h3>
              <span class="modal-sub">{{ formatDateTime(selectedOrder?.createdAt) }}</span>
            </div>
            <button type="button" class="btn-close" (click)="showOrderModal = false">&times;</button>
          </div>

          <div *ngIf="selectedOrder" class="order-detail-content">
            <!-- Customer Delivery Details -->
            <div class="order-meta-box">
              <div class="meta-row">
                <span class="meta-lbl">اسم العميل:</span>
                <strong>{{ selectedOrder.customerName }}</strong>
              </div>
              <div class="meta-row">
                <span class="meta-lbl">رقم الهاتف:</span>
                <strong dir="ltr">{{ selectedOrder.customerPhone }}</strong>
              </div>
              <div class="meta-row" *ngIf="selectedOrder.deliveryAddress">
                <span class="meta-lbl">عنوان التوصيل:</span>
                <span>{{ selectedOrder.deliveryAddress }}</span>
              </div>
              <div class="meta-row" *ngIf="selectedOrder.orderNotes">
                <span class="meta-lbl">ملاحظات الطلب:</span>
                <span>{{ selectedOrder.orderNotes }}</span>
              </div>
            </div>

            <!-- Items Table -->
            <div class="order-items-table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>الصنف المطلوب</th>
                    <th>التاجر</th>
                    <th>سعر الوحدة</th>
                    <th>الكمية</th>
                    <th>الإجمالي الجزئي</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of selectedOrder.items">
                    <td>
                      <strong>{{ item.productName }}</strong>
                    </td>
                    <td class="font-sm">{{ item.vendorName || houseStoreLabel }}</td>
                    <td>{{ item.unitPrice }} ج.م</td>
                    <td>{{ item.quantity }}</td>
                    <td class="price-val">{{ item.totalPrice }} ج.م</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Order Total -->
            <div class="order-summary-row">
              <span>طريقة الدفع: <strong>كاش عند الاستلام (COD)</strong></span>
              <span class="order-total-sum">الإجمالي النهائي: {{ selectedOrder.totalAmount }} ج.م</span>
            </div>

            <!-- Status Lifecycle Controller -->
            <div class="status-updater-box">
              <label class="form-label"><strong>تحديث مرحلة الطلب الحالية:</strong></label>
              <div class="status-control-row">
                <select class="form-control" [(ngModel)]="newOrderStatus">
                  <option value="PENDING">قيد الانتظار (Pending)</option>
                  <option value="CONFIRMED">مؤكد (Confirmed)</option>
                  <option value="PREPARING">قيد التجهيز (Preparing)</option>
                  <option value="COMPLETED">مكتمل ومستلم (Completed)</option>
                  <option value="CANCELLED">ملغي (Cancelled)</option>
                </select>
                <button type="button" class="btn btn-primary" (click)="saveOrderStatus()">
                  حفظ الحالة
                </button>
              </div>
            </div>
          </div>

          <div class="modal-buttons">
            <button type="button" class="btn btn-secondary" (click)="showOrderModal = false">إغلاق</button>
          </div>
        </div>
      </div>

      <!-- Modal 3: Add / Edit Product -->
      <div class="modal-backdrop" *ngIf="showProductModal" (click)="showProductModal = false">
        <div class="modal-dialog" (click)="$event.stopPropagation()">
          <h3 class="modal-title">{{ editingProductId ? 'تعديل بيانات المنتج' : 'إضافة منتج جديد للكتالوج' }}</h3>

          <form (ngSubmit)="saveProduct()">
            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">اسم المنتج بالعربية *</label>
                <input type="text" class="form-control" [(ngModel)]="prodNameAr" name="prodNameAr" placeholder="مثال: زيت محرك تخليقي 5W-30" required />
              </div>
              <div class="form-group half">
                <label class="form-label">الاسم بالإنجليزية *</label>
                <input type="text" class="form-control" [(ngModel)]="prodName" name="prodName" placeholder="Engine Oil 5W-30" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">القسم *</label>
                <select class="form-control" [(ngModel)]="prodCategoryId" name="prodCategoryId" required>
                  <option *ngFor="let cat of categories" [value]="cat.id">
                    {{ cat.nameAr || cat.name }}
                  </option>
                </select>
              </div>
              <div class="form-group half">
                <label class="form-label">الماركة / الشركة المصنعة</label>
                <input type="text" class="form-control" [(ngModel)]="prodBrand" name="prodBrand" placeholder="مثال: تويوتا أو كاسترول" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">رقم القطعة (Part Number)</label>
                <input type="text" class="form-control" [(ngModel)]="prodPartNumber" name="prodPartNumber" placeholder="مثال: TY-08880-80845" dir="ltr" />
              </div>
              <div class="form-group half">
                <label class="form-label">رقم OEM القياسي</label>
                <input type="text" class="form-control" [(ngModel)]="prodOemNumber" name="prodOemNumber" placeholder="OEM Number" dir="ltr" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">سعر البيع (ج.م) *</label>
                <input type="number" class="form-control" [(ngModel)]="prodPrice" name="prodPrice" min="0" step="0.5" required />
              </div>
              <div class="form-group half">
                <label class="form-label">الكمية المتوفرة بالمخزن *</label>
                <input type="number" class="form-control" [(ngModel)]="prodStock" name="prodStock" min="0" required />
              </div>
            </div>

            <!-- Oil specific fields -->
            <div class="form-group checkbox-group">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="prodIsOil" name="prodIsOil" />
                <span>هذا المنتج زيت محرك (تفعيل مواصفات اللزوجة والعبوة)</span>
              </label>
            </div>

            <div class="form-row" *ngIf="prodIsOil">
              <div class="form-group half">
                <label class="form-label">درجة اللزوجة (Viscosity)</label>
                <select class="form-control" [(ngModel)]="prodOilViscosity" name="prodOilViscosity">
                  <option value="0W-20">0W-20</option>
                  <option value="5W-30">5W-30</option>
                  <option value="5W-40">5W-40</option>
                  <option value="10W-40">10W-40</option>
                  <option value="15W-40">15W-40</option>
                  <option value="20W-50">20W-50</option>
                </select>
              </div>
              <div class="form-group half">
                <label class="form-label">حجم العبوة</label>
                <input type="text" class="form-control" [(ngModel)]="prodOilPackageSize" name="prodOilPackageSize" placeholder="مثال: 4 لتر أو 1 لتر" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">الوصف والملاءمة</label>
              <textarea class="form-control" [(ngModel)]="prodDescription" name="prodDescription" rows="2" placeholder="وصف المنتج ومعلومات التوافق"></textarea>
            </div>

            <div class="modal-error" *ngIf="productModalError">{{ productModalError }}</div>

            <div class="modal-buttons">
              <button type="button" class="btn btn-secondary" (click)="showProductModal = false">إلغاء</button>
              <button type="submit" class="btn btn-primary">{{ editingProductId ? 'حفظ التعديلات' : 'إضافة المنتج' }}</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Modal 4: Add/Edit Category -->
      <div class="modal-backdrop" *ngIf="showCategoryModal" (click)="showCategoryModal = false">
        <div class="modal-dialog" (click)="$event.stopPropagation()">
          <h3 class="modal-title">{{ editingCategoryId ? 'تعديل قسم' : 'إضافة قسم جديد' }}</h3>

          <form (ngSubmit)="saveCategory()">
            <div class="form-group">
              <label class="form-label">اسم القسم بالعربية *</label>
              <input type="text" class="form-control" [(ngModel)]="catNameAr" name="catNameAr" placeholder="مثال: منظومة الفرامل" required />
            </div>

            <div class="form-group">
              <label class="form-label">الاسم بالإنجليزية *</label>
              <input type="text" class="form-control" [(ngModel)]="catName" name="catName" placeholder="Brakes" required />
            </div>

            <div class="form-group">
              <label class="form-label">الوصف (اختياري)</label>
              <input type="text" class="form-control" [(ngModel)]="catDesc" name="catDesc" placeholder="وصف تصنيف المنتجات" />
            </div>

            <div class="modal-buttons">
              <button type="button" class="btn btn-secondary" (click)="showCategoryModal = false">إلغاء</button>
              <button type="submit" class="btn btn-primary">{{ editingCategoryId ? 'حفظ' : 'إضافة القسم' }}</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Modal 5: Admin Record Oil Change for Customer Vehicle -->
      <div class="modal-backdrop" *ngIf="showOilModal" (click)="showOilModal = false">
        <div class="modal-dialog" (click)="$event.stopPropagation()">
          <h3 class="modal-title">تسجيل تغيير زيت لمركبة عميل</h3>

          <form (ngSubmit)="saveAdminOilChange()">
            <div class="form-group">
              <label class="form-label">اختر المركبة المستفيدة *</label>
              <select class="form-control" [(ngModel)]="adminOilReq.vehicleId" name="adminOilVehId" required>
                <option *ngFor="let sv of shopVehicles" [value]="sv.vehicle.id">
                  {{ sv.customerName }} - {{ sv.vehicle.make }} {{ sv.vehicle.model }} ({{ sv.vehicle.plateNumber || 'بدون لوحة' }})
                </option>
              </select>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">ماركة ونوع الزيت</label>
                <input type="text" class="form-control" [(ngModel)]="adminOilReq.oilBrand" name="adminOilBrand" placeholder="مثال: Mobil 1 أو تويوتا" />
              </div>
              <div class="form-group half">
                <label class="form-label">درجة اللزوجة</label>
                <select class="form-control" [(ngModel)]="adminOilReq.oilViscosity" name="adminOilViscosity">
                  <option value="5W-30">5W-30</option>
                  <option value="5W-40">5W-40</option>
                  <option value="0W-20">0W-20</option>
                  <option value="10W-40">10W-40</option>
                  <option value="15W-40">15W-40</option>
                  <option value="20W-50">20W-50</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">قراءة العداد الحالية (كم) *</label>
                <input type="number" class="form-control" [(ngModel)]="adminOilReq.mileageAtChange" name="adminOilMileage" min="0" required />
              </div>
              <div class="form-group half">
                <label class="form-label">تاريخ إجراء التغيير *</label>
                <input type="date" class="form-control" [(ngModel)]="adminOilReq.changeDate" name="adminOilDate" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">تاريخ التغيير القادم</label>
                <input type="date" class="form-control" [(ngModel)]="adminOilReq.nextDate" name="adminOilNextDate" />
              </div>
              <div class="form-group half">
                <label class="form-label">العداد القادم المستهدف (كم)</label>
                <input type="number" class="form-control" [(ngModel)]="adminOilReq.nextMileage" name="adminOilNextMileage" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">ملاحظات الفحص</label>
              <textarea class="form-control" [(ngModel)]="adminOilReq.notes" name="adminOilNotes" rows="2"></textarea>
            </div>

            <div class="modal-buttons">
              <button type="button" class="btn btn-secondary" (click)="showOilModal = false">إلغاء</button>
              <button type="submit" class="btn btn-primary">حفظ السجل</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Modal 6: Admin Record Maintenance for Customer Vehicle -->
      <div class="modal-backdrop" *ngIf="showMaintModal" (click)="showMaintModal = false">
        <div class="modal-dialog" (click)="$event.stopPropagation()">
          <h3 class="modal-title">تسجيل صيانة دورية لمركبة عميل</h3>

          <form (ngSubmit)="saveAdminMaintenance()">
            <div class="form-group">
              <label class="form-label">اختر المركبة المستفيدة *</label>
              <select class="form-control" [(ngModel)]="adminMaintReq.vehicleId" name="adminMaintVehId" required>
                <option *ngFor="let sv of shopVehicles" [value]="sv.vehicle.id">
                  {{ sv.customerName }} - {{ sv.vehicle.make }} {{ sv.vehicle.model }} ({{ sv.vehicle.plateNumber || 'بدون لوحة' }})
                </option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">نوع الصيانة الدورية *</label>
              <select class="form-control" [(ngModel)]="adminMaintReq.serviceTypeId" name="adminMaintStId" required>
                <option *ngFor="let st of serviceTypes" [value]="st.id">
                  {{ st.nameAr || st.name }} (كل {{ st.defaultIntervalKm }} كم)
                </option>
              </select>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">قراءة العداد الحالية (كم) *</label>
                <input type="number" class="form-control" [(ngModel)]="adminMaintReq.lastMileage" name="adminMaintMileage" min="0" required />
              </div>
              <div class="form-group half">
                <label class="form-label">تاريخ إجراء الصيانة *</label>
                <input type="date" class="form-control" [(ngModel)]="adminMaintReq.lastDate" name="adminMaintDate" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">تاريخ الصيانة القادمة</label>
                <input type="date" class="form-control" [(ngModel)]="adminMaintReq.nextDate" name="adminMaintNextDate" />
              </div>
              <div class="form-group half">
                <label class="form-label">العداد القادم المستهدف (كم)</label>
                <input type="number" class="form-control" [(ngModel)]="adminMaintReq.nextMileage" name="adminMaintNextMileage" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">ملاحظات وقطع الغيار المستبدلة</label>
              <textarea class="form-control" [(ngModel)]="adminMaintReq.notes" name="adminMaintNotes" rows="2"></textarea>
            </div>

            <div class="modal-buttons">
              <button type="button" class="btn btn-secondary" (click)="showMaintModal = false">إلغاء</button>
              <button type="submit" class="btn btn-primary">حفظ الصيانة</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Modal 7: Add / Edit Service Type -->
      <div class="modal-backdrop" *ngIf="showServiceTypeModal" (click)="showServiceTypeModal = false">
        <div class="modal-dialog" (click)="$event.stopPropagation()">
          <h3 class="modal-title">{{ editingServiceTypeId ? 'تعديل نوع الصيانة' : 'إضافة نوع صيانة دورية' }}</h3>

          <form (ngSubmit)="saveServiceType()">
            <div class="form-group">
              <label class="form-label">اسم الخدمة بالعربية *</label>
              <input type="text" class="form-control" [(ngModel)]="stNameAr" name="stNameAr" placeholder="مثال: فحص وتغيير شمعات الاحتراق" required />
            </div>

            <div class="form-group">
              <label class="form-label">الاسم بالإنجليزية *</label>
              <input type="text" class="form-control" [(ngModel)]="stName" name="stName" placeholder="Spark Plugs Replacement" required />
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">الفترة الزمنية (أيام) *</label>
                <input type="number" class="form-control" [(ngModel)]="stDays" name="stDays" min="30" required />
              </div>
              <div class="form-group half">
                <label class="form-label">فاصل العداد (كم) *</label>
                <input type="number" class="form-control" [(ngModel)]="stMileage" name="stMileage" min="1000" required />
              </div>
            </div>

            <div class="modal-buttons">
              <button type="button" class="btn btn-secondary" (click)="showServiceTypeModal = false">إلغاء</button>
              <button type="submit" class="btn btn-primary">حفظ نوع الصيانة</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-portal-wrapper {
      min-height: 100vh;
      background-color: var(--color-bg);
      color: var(--color-text);
    }

    /* Topbar */
    .admin-topbar {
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

    .admin-brand {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    .admin-badge {
      background-color: var(--color-primary);
      color: #000;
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

    /* Tab Navigation */
    .admin-nav-tabs {
      background-color: var(--color-surface-hover);
      border-bottom: 1px solid var(--color-border);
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
      gap: 0.5rem;
      white-space: nowrap;
      transition: all var(--transition-fast);
    }

    .tab-btn:hover {
      background-color: var(--color-surface);
      color: var(--color-text);
    }

    .tab-btn.active {
      background-color: var(--color-surface);
      color: var(--color-primary);
      border-bottom: 2px solid var(--color-primary);
      font-weight: 800;
    }

    .nav-counter {
      background-color: var(--color-error);
      color: #fff;
      font-size: 0.7rem;
      font-weight: 900;
      padding: 0.1rem 0.45rem;
      border-radius: var(--radius-full);
    }

    /* Content Area */
    .admin-content {
      padding-top: 1.75rem;
      padding-bottom: 3rem;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .panel-header h3 {
      font-size: 1.35rem;
      font-weight: 900;
      margin: 0;
    }

    .panel-sub {
      font-size: 0.85rem;
      color: var(--color-text-muted);
      margin-top: 0.2rem;
    }

    .panel-actions {
      display: flex;
      gap: 0.6rem;
    }

    /* Alert Banner */
    .alert-banner {
      background-color: var(--color-success-bg);
      border: 1px solid var(--color-success);
      color: var(--color-success);
      padding: 0.75rem 1.25rem;
      border-radius: var(--radius-base);
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .alert-close {
      background: transparent;
      border: none;
      color: inherit;
      font-size: 1.2rem;
      cursor: pointer;
    }

    /* KPI Grid */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 1.75rem;
    }

    .kpi-card {
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .kpi-card:hover {
      border-color: var(--color-border-strong);
      transform: translateY(-2px);
    }

    .kpi-card.highlight-gold {
      border-color: rgba(217, 119, 6, 0.4);
      background: linear-gradient(180deg, var(--color-surface) 0%, rgba(217, 119, 6, 0.06) 100%);
    }

    .kpi-icon {
      font-size: 2rem;
    }

    .kpi-body {
      display: flex;
      flex-direction: column;
    }

    .kpi-val {
      font-size: 1.75rem;
      font-weight: 900;
      color: var(--color-text);
      font-family: var(--font-mono);
      line-height: 1.1;
    }

    .kpi-lbl {
      font-size: 0.8rem;
      color: var(--color-text-muted);
      margin-top: 0.25rem;
      font-weight: 700;
    }

    /* Quick Actions */
    .quick-actions-bar {
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: 1rem 1.25rem;
      display: flex;
      align-items: center;
      gap: 1.25rem;
      margin-bottom: 1.75rem;
      flex-wrap: wrap;
    }

    .quick-actions-bar h4 {
      font-size: 0.9rem;
      font-weight: 800;
      color: var(--color-text-secondary);
      margin: 0;
    }

    .actions-group {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    /* Filters Bar */
    .filters-bar {
      display: flex;
      gap: 0.75rem;
      margin-bottom: 1.25rem;
      padding: 1rem;
      align-items: center;
      flex-wrap: wrap;
    }

    .filter-search {
      flex: 2;
      min-width: 260px;
    }

    .filter-select {
      flex: 1;
      min-width: 180px;
    }

    .filter-toggle-group {
      display: flex;
      gap: 0.35rem;
    }

    /* Tables */
    .table-container {
      padding: 0;
      overflow: hidden;
    }

    .table-responsive {
      overflow-x: auto;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      text-align: right;
    }

    .data-table th {
      background-color: var(--color-surface-hover);
      padding: 0.85rem 1rem;
      font-size: 0.8rem;
      font-weight: 800;
      color: var(--color-text-secondary);
      border-bottom: 1px solid var(--color-border);
      white-space: nowrap;
    }

    .data-table td {
      padding: 0.9rem 1rem;
      border-bottom: 1px solid var(--color-border-subtle);
      font-size: 0.85rem;
      vertical-align: middle;
    }

    .data-table tr:hover td {
      background-color: var(--color-surface-hover);
    }

    .data-table tr.disabled-row td {
      opacity: 0.5;
    }

    .prod-cell {
      display: flex;
      flex-direction: column;
    }

    .prod-title {
      font-weight: 800;
      color: var(--color-text);
    }

    .prod-en {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    .prod-cat-brand {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .brand-tag {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    .price-val {
      font-family: var(--font-mono);
      font-weight: 800;
      color: var(--color-primary);
    }

    .stock-control {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }

    .stock-btn {
      background-color: var(--color-surface-hover);
      border: 1px solid var(--color-border);
      color: var(--color-text);
      width: 24px;
      height: 24px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-weight: 800;
    }

    .stock-qty {
      font-family: var(--font-mono);
      font-weight: 800;
      min-width: 24px;
      text-align: center;
    }

    .stock-qty.low-stock {
      color: var(--color-error);
    }

    .toggle-status-btn {
      background-color: var(--color-error-bg);
      color: var(--color-error);
      border: 1px solid rgba(239, 68, 68, 0.3);
      padding: 0.25rem 0.6rem;
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 800;
      cursor: pointer;
    }

    .toggle-status-btn.active {
      background-color: var(--color-success-bg);
      color: var(--color-success);
      border-color: rgba(16, 185, 129, 0.3);
    }

    .row-actions {
      display: flex;
      gap: 0.4rem;
    }

    .plate-badge {
      background-color: var(--color-surface-hover);
      border: 1px solid var(--color-border-strong);
      color: var(--color-text);
      font-weight: 800;
      font-size: 0.75rem;
      padding: 0.2rem 0.5rem;
      border-radius: var(--radius-sm);
    }

    /* Status Pills */
    .status-pill {
      display: inline-flex;
      align-items: center;
      padding: 0.2rem 0.6rem;
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 800;
    }

    .status-pill.pending { background: var(--color-warning-bg); color: var(--color-warning); border: 1px solid var(--color-warning-border); }
    .status-pill.confirmed { background: var(--color-info-bg); color: var(--color-info); border: 1px solid var(--color-info-border); }
    .status-pill.preparing { background: var(--color-secondary-subtle); color: var(--color-secondary); border: 1px solid rgba(15, 118, 110, 0.3); }
    .status-pill.completed { background: var(--color-success-bg); color: var(--color-success); border: 1px solid var(--color-success-border); }
    .status-pill.cancelled { background: var(--color-error-bg); color: var(--color-error); border: 1px solid var(--color-error-border); }
    .status-pill.vendor-pending { background: var(--color-warning-bg); color: var(--color-warning); border: 1px solid var(--color-warning-border); }
    .status-pill.vendor-approved { background: var(--color-success-bg); color: var(--color-success); border: 1px solid var(--color-success-border); }
    .status-pill.vendor-suspended { background: var(--color-error-bg); color: var(--color-error); border: 1px solid var(--color-error-border); }

    .vendor-cell .badge {
      display: inline-block;
      margin: 0.1rem;
      white-space: nowrap;
    }

    /* Empty States */
    .empty-state {
      text-align: center;
      padding: 3rem 1.5rem;
      color: var(--color-text-muted);
      font-size: 0.95rem;
    }

    /* Typography & Utilities */
    .font-mono { font-family: var(--font-mono); }
    .font-sm { font-size: 0.8rem; }
    .text-muted { color: var(--color-text-muted); }
    .text-gold { color: var(--color-primary); font-weight: 800; }
    .text-blue { color: var(--color-secondary); font-weight: 800; }
    .text-right { text-align: right; }

    /* Modals & Dialogs (Solid 2rem Padding) */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background-color: rgba(15, 23, 42, 0.5);
      backdrop-filter: blur(2px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }

    .modal-dialog {
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 2rem;
      width: 100%;
      max-width: 560px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: var(--shadow-modal);
      box-sizing: border-box;
    }

    .customer-360-dialog, .order-detail-dialog {
      max-width: 720px;
    }

    .modal-header-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
    }

    .modal-title {
      font-size: 1.25rem;
      font-weight: 900;
      margin: 0;
    }

    .modal-sub {
      font-size: 0.8rem;
      color: var(--color-text-muted);
    }

    .btn-close {
      background: transparent;
      border: none;
      color: var(--color-text-muted);
      font-size: 1.5rem;
      cursor: pointer;
      line-height: 1;
    }

    .btn-close:hover {
      color: var(--color-text);
    }

    .form-row {
      display: flex;
      gap: 1rem;
    }

    .half {
      flex: 1;
    }

    .modal-buttons {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      margin-top: 1.75rem;
    }

    .modal-error {
      background: var(--color-error-bg);
      color: var(--color-error);
      padding: 0.5rem 0.75rem;
      border-radius: var(--radius-base);
      font-size: 0.85rem;
      margin-top: 0.5rem;
    }

    /* Customer 360 Content */
    .profile-stats-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }

    .stat-box {
      background: var(--color-surface-hover);
      padding: 0.85rem;
      border-radius: var(--radius-base);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .stat-num {
      font-size: 1.25rem;
      font-weight: 900;
      font-family: var(--font-mono);
    }

    .price-color { color: var(--color-primary); }

    .stat-label {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    .drawer-sub-section {
      margin-bottom: 1.5rem;
    }

    .drawer-sub-section h4 {
      font-size: 0.95rem;
      font-weight: 800;
      margin-bottom: 0.75rem;
      color: var(--color-text-secondary);
    }

    .drawer-cards-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .drawer-card {
      background: var(--color-surface-hover);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-base);
      padding: 0.75rem;
    }

    .dc-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.25rem;
    }

    .dc-body {
      display: flex;
      justify-content: space-between;
      font-size: 0.8rem;
      color: var(--color-text-muted);
    }

    .empty-sub {
      font-size: 0.8rem;
      color: var(--color-text-muted);
      padding: 0.5rem 0;
    }

    /* Order Details Box */
    .order-meta-box {
      background: var(--color-surface-hover);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-base);
      padding: 1rem;
      margin-bottom: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      font-size: 0.85rem;
    }

    .meta-row {
      display: flex;
      gap: 0.75rem;
    }

    .meta-lbl {
      color: var(--color-text-muted);
      min-width: 100px;
    }

    .order-summary-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 0;
      border-top: 1px solid var(--color-border);
      border-bottom: 1px solid var(--color-border);
      margin: 1rem 0;
    }

    .order-total-sum {
      font-size: 1.15rem;
      font-weight: 900;
      color: var(--color-primary);
      font-family: var(--font-mono);
    }

    .status-updater-box {
      background: rgba(217, 119, 6, 0.05);
      border: 1px solid rgba(217, 119, 6, 0.3);
      border-radius: var(--radius-base);
      padding: 1rem;
    }

    .status-control-row {
      display: flex;
      gap: 0.75rem;
      margin-top: 0.5rem;
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  productService = inject(ProductService);
  orderService = inject(OrderService);
  maintenanceService = inject(MaintenanceService);
  adminService = inject(AdminService);
  authService = inject(AuthService);
  cdr = inject(ChangeDetectorRef);

  Math = Math;

  activeTab: 'dashboard' | 'products' | 'customers' | 'vehicles' | 'orders' | 'vendors' | 'settings' = 'dashboard';
  systemMessage = '';

  /** Label shown for products / order items that belong to the house store (no vendor). */
  readonly houseStoreLabel = 'المتجر الرئيسي';

  // Data Arrays
  products: Product[] = [];
  categories: Category[] = [];
  customers: CustomerSummary[] = [];
  shopVehicles: AdminVehicleSummary[] = [];
  orders: Order[] = [];
  serviceTypes: MaintenanceServiceType[] = [];
  vendors: AdminVendorSummary[] = [];

  // Search & Filters
  productSearch = '';
  productCategoryFilter = '';
  customerSearch = '';
  vehicleSearch = '';
  vehicleFilterMode: 'all' | 'due' = 'all';
  orderSearch = '';
  orderStatusFilter = '';
  vendorSearch = '';
  vendorStatusFilter: VendorStatus | '' = '';
  vendorUpdatingId: number | null = null;

  // Modals visibility
  showProductModal = false;
  showCategoryModal = false;
  showCustomerModal = false;
  showOrderModal = false;
  showOilModal = false;
  showMaintModal = false;
  showServiceTypeModal = false;

  // Selected for inspection
  selectedCustomerOverview: CustomerOverview | null = null;
  selectedOrder: Order | null = null;
  newOrderStatus: OrderStatus = 'PENDING';

  // Product Form State
  editingProductId: number | null = null;
  prodName = '';
  prodNameAr = '';
  prodCategoryId: number = 1;
  prodBrand = '';
  prodPartNumber = '';
  prodOemNumber = '';
  prodPrice = 100;
  prodStock = 10;
  prodIsOil = false;
  prodOilViscosity = '5W-30';
  prodOilPackageSize = '4L';
  prodDescription = '';
  productModalError = '';

  // Category Form State
  editingCategoryId: number | null = null;
  catName = '';
  catNameAr = '';
  catDesc = '';

  // Service Type Form State
  editingServiceTypeId: number | null = null;
  stName = '';
  stNameAr = '';
  stDays = 180;
  stMileage = 10000;

  // Admin Service Requests
  adminOilReq: OilChangeRecordRequest = {
    vehicleId: 1,
    oilViscosity: '5W-30',
    mileageAtChange: 50000,
    changeDate: new Date().toISOString().substring(0, 10)
  };

  adminMaintReq: MaintenanceRecordRequest = {
    vehicleId: 1,
    serviceTypeId: 1,
    lastMileage: 50000,
    lastDate: new Date().toISOString().substring(0, 10)
  };

  constructor() {
    effect(() => {
      if (!this.authService.isAdmin()) {
        this.products = [];
        this.categories = [];
        this.customers = [];
        this.shopVehicles = [];
        this.orders = [];
        this.serviceTypes = [];
        this.vendors = [];
        this.selectedCustomerOverview = null;
        this.selectedOrder = null;
        this.cdr.markForCheck();
      }
    });
  }

  ngOnInit(): void {
    if (this.authService.isAdmin()) {
      this.loadAllData();
    }
  }

  loadAllData(): void {
    this.loadProducts();
    this.loadCategories();
    this.loadCustomers();
    this.loadShopVehicles();
    this.loadOrders();
    this.loadServiceTypes();
    this.loadVendors();
  }

  loadVendors(): void {
    // Fetch every vendor once; the status filter is applied client-side so the
    // per-status counters in the filter dropdown and tab badge stay accurate.
    this.adminService.getVendors().subscribe({
      next: list => {
        this.vendors = list || [];
        this.cdr.markForCheck();
      }
    });
  }

  loadProducts(): void {
    this.productService.getAllProductsAdmin().subscribe({
      next: res => {
        this.products = res.data || [];
        this.cdr.markForCheck();
      }
    });
  }

  loadCategories(): void {
    this.productService.getAllCategoriesAdmin().subscribe({
      next: res => {
        this.categories = res.data || [];
        this.cdr.markForCheck();
      }
    });
  }

  loadCustomers(): void {
    this.adminService.getCustomers().subscribe({
      next: custs => {
        this.customers = custs || [];
        this.cdr.markForCheck();
      }
    });
  }

  loadShopVehicles(): void {
    this.adminService.getVehiclesSummary().subscribe({
      next: vList => {
        this.shopVehicles = vList || [];
        this.cdr.markForCheck();
      }
    });
  }

  loadOrders(): void {
    this.orderService.getAllOrdersAdmin().subscribe({
      next: res => {
        this.orders = res.data || [];
        this.cdr.markForCheck();
      }
    });
  }

  loadServiceTypes(): void {
    this.maintenanceService.getAllServiceTypesAdmin().subscribe({
      next: res => {
        this.serviceTypes = res.data || [];
        this.cdr.markForCheck();
      }
    });
  }

  // --- Filtered Computed Lists ---
  get filteredProducts(): Product[] {
    return this.products.filter(p => {
      const matchCat = !this.productCategoryFilter || p.categoryId === +this.productCategoryFilter;
      const q = this.productSearch.trim().toLowerCase();
      const matchQ = !q ||
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.nameAr && p.nameAr.toLowerCase().includes(q)) ||
        (p.partNumber && p.partNumber.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q));
      return matchCat && matchQ;
    });
  }

  get filteredCustomers(): CustomerSummary[] {
    const q = this.customerSearch.trim().toLowerCase();
    if (!q) return this.customers;
    return this.customers.filter(c =>
      (c.username && c.username.toLowerCase().includes(q)) ||
      (c.fullName && c.fullName.toLowerCase().includes(q)) ||
      (c.phone && c.phone.includes(q)) ||
      (c.email && c.email.toLowerCase().includes(q))
    );
  }

  get filteredVehicles(): AdminVehicleSummary[] {
    return this.shopVehicles.filter(sv => {
      const q = this.vehicleSearch.trim().toLowerCase();
      const matchQ = !q ||
        (sv.customerName && sv.customerName.toLowerCase().includes(q)) ||
        (sv.customerPhone && sv.customerPhone.includes(q)) ||
        (sv.vehicle.make && sv.vehicle.make.toLowerCase().includes(q)) ||
        (sv.vehicle.model && sv.vehicle.model.toLowerCase().includes(q)) ||
        (sv.vehicle.plateNumber && sv.vehicle.plateNumber.includes(q));

      if (this.vehicleFilterMode === 'due') {
        const isDue = sv.nextOilChangeDate || sv.nextOilChangeMileage || sv.nextMaintenanceDate;
        return matchQ && isDue;
      }
      return matchQ;
    });
  }

  get filteredOrders(): Order[] {
    return this.orders.filter(o => {
      const matchStatus = !this.orderStatusFilter || o.status === this.orderStatusFilter;
      const q = this.orderSearch.trim().toLowerCase();
      const matchQ = !q ||
        (o.orderNumber && o.orderNumber.toLowerCase().includes(q)) ||
        (o.customerName && o.customerName.toLowerCase().includes(q)) ||
        (o.customerPhone && o.customerPhone.includes(q));
      return matchStatus && matchQ;
    });
  }

  get filteredVendors(): AdminVendorSummary[] {
    const q = this.vendorSearch.trim().toLowerCase();
    return this.vendors.filter(v => {
      const matchStatus = !this.vendorStatusFilter || v.status === this.vendorStatusFilter;
      const matchQ = !q ||
        (v.storeName && v.storeName.toLowerCase().includes(q)) ||
        (v.storeNameAr && v.storeNameAr.toLowerCase().includes(q)) ||
        (v.ownerUsername && v.ownerUsername.toLowerCase().includes(q)) ||
        (v.ownerEmail && v.ownerEmail.toLowerCase().includes(q)) ||
        (v.phone && v.phone.includes(q));
      return matchStatus && matchQ;
    });
  }

  // --- Vendor Helpers & Actions ---
  getVendorCountByStatus(status: VendorStatus): number {
    return this.vendors.filter(v => v.status === status).length;
  }

  /** Distinct seller names across an order's items; items without a vendor belong to the house store. */
  getOrderVendorNames(order: Order): string[] {
    const items = order.items || [];
    if (items.length === 0) return [this.houseStoreLabel];
    const names = new Set<string>();
    for (const item of items) {
      names.add(item.vendorName || this.houseStoreLabel);
    }
    return Array.from(names);
  }

  setVendorStatus(vendor: AdminVendorSummary, status: VendorStatus): void {
    if (vendor.status === status) return;
    if (status === 'SUSPENDED' && !confirm(`هل تريد إيقاف التاجر "${vendor.storeNameAr || vendor.storeName}"؟ ستُخفى منتجاته من المتجر.`)) {
      return;
    }
    this.vendorUpdatingId = vendor.id;
    this.adminService.updateVendorStatus(vendor.id, status).subscribe({
      next: updated => {
        const idx = this.vendors.findIndex(v => v.id === vendor.id);
        if (idx !== -1) {
          // Keep counts from the existing row if the PATCH response omits them.
          this.vendors[idx] = { ...this.vendors[idx], ...(updated || {}), status: updated?.status || status };
        }
        this.vendorUpdatingId = null;
        this.systemMessage = `تم تحديث حالة التاجر ${vendor.storeNameAr || vendor.storeName} إلى ${this.translateVendorStatus(updated?.status || status)}`;
        this.cdr.markForCheck();
      },
      error: err => {
        this.vendorUpdatingId = null;
        this.systemMessage = err.error?.message || 'تعذر تحديث حالة التاجر';
        this.cdr.markForCheck();
      }
    });
  }

  translateVendorStatus(status: VendorStatus): string {
    switch (status) {
      case 'PENDING': return 'بانتظار الاعتماد';
      case 'APPROVED': return 'معتمد';
      case 'SUSPENDED': return 'موقوف';
      default: return status;
    }
  }

  // --- Operational Counters ---
  getPendingOrdersCount(): number {
    return this.orders.filter(o => o.status === 'PENDING').length;
  }

  getTodayOrdersCount(): number {
    const today = new Date().toISOString().substring(0, 10);
    return this.orders.filter(o => o.createdAt && o.createdAt.startsWith(today)).length;
  }

  getDueVehiclesCount(): number {
    return this.shopVehicles.filter(sv => sv.nextOilChangeDate || sv.nextMaintenanceDate).length;
  }

  // --- Customer 360 Actions ---
  openCustomerOverview(customerId: number): void {
    this.adminService.getCustomerOverview(customerId).subscribe({
      next: overview => {
        this.selectedCustomerOverview = overview;
        this.showCustomerModal = true;
        this.cdr.markForCheck();
      }
    });
  }

  // --- Order Inspector Actions ---
  openOrderDetails(order: Order): void {
    this.selectedOrder = order;
    this.newOrderStatus = order.status;
    this.showOrderModal = true;
  }

  saveOrderStatus(): void {
    if (!this.selectedOrder) return;
    this.orderService.updateOrderStatus(this.selectedOrder.id, this.newOrderStatus).subscribe({
      next: res => {
        const updated = res.data;
        this.selectedOrder!.status = updated.status;
        const idx = this.orders.findIndex(o => o.id === updated.id);
        if (idx !== -1) this.orders[idx] = updated;
        this.systemMessage = `تم تحديث حالة الطلب ${updated.orderNumber} إلى ${this.translateStatus(updated.status)}`;
        this.showOrderModal = false;
        this.cdr.markForCheck();
      }
    });
  }

  // --- Product Management Actions ---
  openAddProductModal(): void {
    this.editingProductId = null;
    this.prodName = '';
    this.prodNameAr = '';
    this.prodCategoryId = this.categories[0]?.id || 1;
    this.prodBrand = '';
    this.prodPartNumber = '';
    this.prodOemNumber = '';
    this.prodPrice = 100;
    this.prodStock = 10;
    this.prodIsOil = false;
    this.prodOilViscosity = '5W-30';
    this.prodOilPackageSize = '4L';
    this.prodDescription = '';
    this.productModalError = '';
    this.showProductModal = true;
  }

  openEditProductModal(p: Product): void {
    this.editingProductId = p.id;
    this.prodName = p.name;
    this.prodNameAr = p.nameAr || '';
    this.prodCategoryId = p.categoryId || (this.categories[0]?.id || 1);
    this.prodBrand = p.brand || '';
    this.prodPartNumber = p.partNumber || '';
    this.prodOemNumber = p.oemNumber || '';
    this.prodPrice = p.price;
    this.prodStock = p.stockQuantity;
    this.prodIsOil = !!p.isOil;
    this.prodOilViscosity = p.oilViscosity || '5W-30';
    this.prodOilPackageSize = p.oilPackageSize || '4L';
    this.prodDescription = p.description || '';
    this.productModalError = '';
    this.showProductModal = true;
  }

  saveProduct(): void {
    if (!this.prodName.trim() && !this.prodNameAr.trim()) {
      this.productModalError = 'يرجى إدخال اسم المنتج';
      return;
    }

    const req: ProductRequest = {
      name: this.prodName.trim() || this.prodNameAr.trim(),
      nameAr: this.prodNameAr.trim() || undefined,
      categoryId: this.prodCategoryId,
      brand: this.prodBrand.trim() || undefined,
      partNumber: this.prodPartNumber.trim() || undefined,
      oemNumber: this.prodOemNumber.trim() || undefined,
      price: this.prodPrice,
      stockQuantity: this.prodStock,
      isOil: this.prodIsOil,
      oilViscosity: this.prodIsOil ? this.prodOilViscosity : undefined,
      oilPackageSize: this.prodIsOil ? this.prodOilPackageSize : undefined,
      description: this.prodDescription.trim() || undefined,
      isActive: true
    };

    if (this.editingProductId) {
      this.productService.updateProduct(this.editingProductId, req).subscribe({
        next: () => {
          this.showProductModal = false;
          this.loadProducts();
          this.systemMessage = 'تم تعديل المنتج بنجاح';
        },
        error: err => {
          this.productModalError = err.error?.message || 'تعذر تعديل المنتج';
        }
      });
    } else {
      this.productService.createProduct(req).subscribe({
        next: () => {
          this.showProductModal = false;
          this.loadProducts();
          this.systemMessage = 'تمت إضافة المنتج بنجاح';
        },
        error: err => {
          this.productModalError = err.error?.message || 'تعذر إضافة المنتج';
        }
      });
    }
  }

  adjustStock(p: Product, delta: number): void {
    const newQty = Math.max(0, p.stockQuantity + delta);
    this.productService.updateStock(p.id, newQty).subscribe({
      next: () => {
        p.stockQuantity = newQty;
        this.cdr.markForCheck();
      }
    });
  }

  toggleProductActive(p: Product): void {
    this.productService.toggleActive(p.id, !p.isActive).subscribe({
      next: () => {
        p.isActive = !p.isActive;
        this.cdr.markForCheck();
      }
    });
  }

  deleteProduct(id: number): void {
    if (confirm('هل أنت متأكد من حذف هذا المنتج نهائياً؟')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => this.loadProducts()
      });
    }
  }

  // --- Category Actions ---
  saveCategory(): void {
    const cat: Partial<Category> = {
      name: this.catName.trim() || this.catNameAr.trim(),
      nameAr: this.catNameAr.trim() || undefined,
      description: this.catDesc.trim() || undefined,
      isActive: true
    };

    if (this.editingCategoryId) {
      this.productService.updateCategory(this.editingCategoryId, cat).subscribe({
        next: () => {
          this.showCategoryModal = false;
          this.loadCategories();
        }
      });
    } else {
      this.productService.createCategory(cat).subscribe({
        next: () => {
          this.showCategoryModal = false;
          this.loadCategories();
        }
      });
    }
  }

  // --- Service Recording Actions ---
  openAdminOilChangeModal(): void {
    this.adminOilReq = {
      vehicleId: this.shopVehicles[0]?.vehicle.id || 1,
      oilViscosity: '5W-30',
      mileageAtChange: this.shopVehicles[0]?.vehicle.currentMileage || 50000,
      changeDate: new Date().toISOString().substring(0, 10)
    };
    this.showOilModal = true;
  }

  openQuickOilForVehicle(sv: AdminVehicleSummary): void {
    this.adminOilReq = {
      vehicleId: sv.vehicle.id,
      oilViscosity: '5W-30',
      mileageAtChange: sv.vehicle.currentMileage || 50000,
      changeDate: new Date().toISOString().substring(0, 10)
    };
    this.showOilModal = true;
  }

  saveAdminOilChange(): void {
    this.adminService.recordOilChange(this.adminOilReq).subscribe({
      next: () => {
        this.showOilModal = false;
        this.loadShopVehicles();
        this.systemMessage = 'تم تسجيل تغيير الزيت للمركبة بنجاح';
      }
    });
  }

  openAdminMaintenanceModal(): void {
    this.adminMaintReq = {
      vehicleId: this.shopVehicles[0]?.vehicle.id || 1,
      serviceTypeId: this.serviceTypes[0]?.id || 1,
      lastMileage: this.shopVehicles[0]?.vehicle.currentMileage || 50000,
      lastDate: new Date().toISOString().substring(0, 10)
    };
    this.showMaintModal = true;
  }

  openQuickMaintForVehicle(sv: AdminVehicleSummary): void {
    this.adminMaintReq = {
      vehicleId: sv.vehicle.id,
      serviceTypeId: this.serviceTypes[0]?.id || 1,
      lastMileage: sv.vehicle.currentMileage || 50000,
      lastDate: new Date().toISOString().substring(0, 10)
    };
    this.showMaintModal = true;
  }

  saveAdminMaintenance(): void {
    this.adminService.recordMaintenance(this.adminMaintReq).subscribe({
      next: () => {
        this.showMaintModal = false;
        this.loadShopVehicles();
        this.systemMessage = 'تم تسجيل الصيانة الدورية للمركبة بنجاح';
      }
    });
  }

  // --- Service Types Actions ---
  openAddServiceTypeModal(): void {
    this.editingServiceTypeId = null;
    this.stName = '';
    this.stNameAr = '';
    this.stDays = 180;
    this.stMileage = 10000;
    this.showServiceTypeModal = true;
  }

  openEditServiceTypeModal(st: MaintenanceServiceType): void {
    this.editingServiceTypeId = st.id;
    this.stName = st.name;
    this.stNameAr = st.nameAr || '';
    this.stDays = st.defaultIntervalDays || 180;
    this.stMileage = st.defaultIntervalKm || 10000;
    this.showServiceTypeModal = true;
  }

  saveServiceType(): void {
    const dto: Partial<MaintenanceServiceType> = {
      name: this.stName.trim() || this.stNameAr.trim(),
      nameAr: this.stNameAr.trim() || undefined,
      defaultIntervalDays: this.stDays,
      defaultIntervalKm: this.stMileage,
      isActive: true
    };

    if (this.editingServiceTypeId) {
      this.maintenanceService.updateServiceType(this.editingServiceTypeId, dto).subscribe({
        next: () => {
          this.showServiceTypeModal = false;
          this.loadServiceTypes();
        }
      });
    } else {
      this.maintenanceService.createServiceType(dto).subscribe({
        next: () => {
          this.showServiceTypeModal = false;
          this.loadServiceTypes();
        }
      });
    }
  }

  triggerReminderSweep(): void {
    this.adminService.triggerReminderSweep().subscribe({
      next: res => {
        this.systemMessage = `تم إجراء فحص التذكيرات بنجاح: تم إنشاء وتحديث ${res.notificationsCreated} إشعار دوري`;
        this.cdr.markForCheck();
      }
    });
  }

  // --- Helpers ---
  translateStatus(status: OrderStatus): string {
    switch (status) {
      case 'PENDING': return 'قيد الانتظار';
      case 'CONFIRMED': return 'مؤكد';
      case 'PREPARING': return 'قيد التجهيز';
      case 'COMPLETED': return 'مكتمل ومستلم';
      case 'CANCELLED': return 'ملغي';
      default: return status;
    }
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '-';
    return dateStr.substring(0, 10);
  }

  formatDateTime(dateStr?: string): string {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return `${d.toLocaleDateString('ar-EG')} ${d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`;
  }
}
