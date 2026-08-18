import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { OrderService } from '../../core/services/order.service';
import { MaintenanceService } from '../../core/services/maintenance.service';
import { AuthService, LoginRequest, RegisterRequest } from '../../core/services/auth.service';
import { Category, Product, ProductRequest } from '../../core/models/product.model';
import { Order } from '../../core/models/order.model';
import { MaintenanceServiceType } from '../../core/models/maintenance.model';
import { ImageHelper } from '../../core/utils/image-fallback';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-page">
      <div class="container admin-container">
        <!-- Admin Not Logged In View -->
        <div class="card admin-login-card" *ngIf="!authService.isAdmin()">
          <div class="auth-icon">🔒</div>
          <h2>لوحة الإدارة - تسجيل دخول المسؤول</h2>
          <p class="auth-desc">يجب تسجيل الدخول بحساب مسؤول النظام للوصول إلى إدارة المنتجات، الطلبات، والصيانة.</p>

          <!-- Bootstrap Banner if no admin exists -->
          <div class="bootstrap-alert" *ngIf="hasAdmin === false">
            <strong>تنبيه:</strong> لا يوجد حساب مدير مسجل في قاعدة البيانات. يرجى إنشاء حساب المدير الرئيسي.
          </div>

          <div class="error-banner" *ngIf="loginError">{{ loginError }}</div>
          <div class="success-banner" *ngIf="loginSuccess">{{ loginSuccess }}</div>

          <form (ngSubmit)="submitAdminAuth()" class="admin-login-form">
            <ng-container *ngIf="hasAdmin === false">
              <div class="form-group">
                <label class="form-label">الاسم بالكامل</label>
                <input type="text" class="form-control" [(ngModel)]="adminRegData.fullName" name="admFullName" required placeholder="المدير المسؤول" />
              </div>
              <div class="form-group">
                <label class="form-label">البريد الإلكتروني</label>
                <input type="email" class="form-control" [(ngModel)]="adminRegData.email" name="admEmail" required placeholder="admin@shop.local" dir="ltr" />
              </div>
            </ng-container>

            <div class="form-group">
              <label class="form-label">اسم المستخدم</label>
              <input type="text" class="form-control" [(ngModel)]="adminLoginData.username" name="admUsername" required placeholder="admin" dir="ltr" />
            </div>

            <div class="form-group">
              <label class="form-label">كلمة المرور</label>
              <input type="password" class="form-control" [(ngModel)]="adminLoginData.password" name="admPassword" required placeholder="••••••••" dir="ltr" />
            </div>

            <button type="submit" class="btn btn-primary btn-lg" [disabled]="loading">
              {{ loading ? 'جاري التحقق...' : (hasAdmin === false ? 'إنشاء حساب المدير وتفعيل اللوحة' : 'دخول لوحة الإدارة') }}
            </button>
          </form>
        </div>

        <!-- Admin Logged In Dashboard -->
        <div *ngIf="authService.isAdmin()">
          <!-- Admin Header -->
          <div class="admin-header">
            <div>
              <div class="admin-badge">لوحة تحكم المتجر والورشة</div>
              <h1 class="admin-title">إدارة المنتجات، الطلبات، والصيانة</h1>
              <p class="admin-sub">مرحباً بك، {{ authService.currentUser()?.fullName || 'المسؤول' }}. يمكنك إدارة المخزون وتأكيد طلبات الدفع عند الاستلام وضبط مواعيد الصيانة.</p>
            </div>

            <div class="header-actions">
              <button type="button" class="btn btn-secondary" (click)="openCategoryModal()">
                + قسم جديد
              </button>
              <button type="button" class="btn btn-primary" (click)="openAddProductModal()">
                + إضافة منتج / زيت جديد
              </button>
            </div>
          </div>

          <!-- KPI Summary Cards -->
          <div class="kpi-grid">
            <div class="card kpi-card">
              <div class="kpi-label">إجمالي المنتجات والقطع</div>
              <div class="kpi-val">{{ products.length }}</div>
              <div class="kpi-sub">موزعة على {{ categories.length }} أقسام</div>
            </div>

            <div class="card kpi-card">
              <div class="kpi-label">إجمالي القطع بالمخزن</div>
              <div class="kpi-val">{{ totalStockUnits() }}</div>
              <div class="kpi-sub">قطعة متوفرة حالياً</div>
            </div>

            <div class="card kpi-card">
              <div class="kpi-label">القيمة التقديرية للمخزون</div>
              <div class="kpi-val highlight price-tag">
                <span>{{ totalInventoryValue() | number:'1.0-0' }}</span>
                <span class="price-currency">ج.م</span>
              </div>
              <div class="kpi-sub">إجمالي سعر البيع</div>
            </div>

            <div class="card kpi-card">
              <div class="kpi-label">طلبات كاش معلقة</div>
              <div class="kpi-val" [class.alert-val]="pendingOrdersCount() > 0">{{ pendingOrdersCount() }}</div>
              <div class="kpi-sub">تتطلب التأكيد والتوصيل</div>
            </div>
          </div>

          <!-- Navigation Tabs -->
          <div class="admin-tabs">
            <button
              type="button"
              class="admin-tab-btn"
              [class.active]="currentTab === 'products'"
              (click)="currentTab = 'products'"
            >
              📦 إدارة المنتجات وقطع الغيار ({{ products.length }})
            </button>
            <button
              type="button"
              class="admin-tab-btn"
              [class.active]="currentTab === 'categories'"
              (click)="currentTab = 'categories'"
            >
              🏷️ إدارة الأقسام والفئات ({{ categories.length }})
            </button>
            <button
              type="button"
              class="admin-tab-btn"
              [class.active]="currentTab === 'orders'"
              (click)="currentTab = 'orders'"
            >
              💵 طلبات الدفع عند الاستلام ({{ orders.length }})
            </button>
            <button
              type="button"
              class="admin-tab-btn"
              [class.active]="currentTab === 'maintenance'"
              (click)="currentTab = 'maintenance'"
            >
              🔧 إعدادات الصيانة والتنبيهات ({{ serviceTypes.length }})
            </button>
          </div>

          <!-- TAB 1: PRODUCTS -->
          <div class="tab-content" *ngIf="currentTab === 'products'">
            <div class="card table-card">
              <div class="table-header">
                <h3>كتالوج المنتجات والزيوت بالمخزن</h3>
                <input
                  type="text"
                  class="form-control table-search"
                  [(ngModel)]="productSearch"
                  placeholder="بحث باسم القطعة أو رقم القطعة..."
                />
              </div>

              <div class="table-responsive">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>القطعة / المنتج</th>
                      <th>القسم</th>
                      <th>رقم القطعة (Part No)</th>
                      <th>السعر</th>
                      <th>المخزون</th>
                      <th>الحالة</th>
                      <th>إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let p of filteredAdminProducts()">
                      <td>
                        <div class="table-item-cell">
                          <img [src]="getImageUrl(p)" [alt]="p.nameAr || p.name" class="table-thumb" />
                          <div>
                            <div class="table-item-name">{{ p.nameAr || p.name }}</div>
                            <span class="badge badge-gold" *ngIf="p.isOil">{{ p.oilViscosity || 'زيت' }}</span>
                          </div>
                        </div>
                      </td>
                      <td>{{ p.categoryNameAr || p.categoryName || '-' }}</td>
                      <td><code>{{ p.partNumber || '-' }}</code></td>
                      <td>
                        <strong class="price-tag">
                          <span>{{ p.price | number:'1.2-2' }}</span>
                          <span class="price-currency">ج.م</span>
                        </strong>
                      </td>
                      <td>
                        <div class="stock-adjust-box">
                          <button class="btn-micro" (click)="adjustStock(p, -1)" [disabled]="p.stockQuantity <= 0">-</button>
                          <span class="stock-number">{{ p.stockQuantity }}</span>
                          <button class="btn-micro" (click)="adjustStock(p, 1)">+</button>
                        </div>
                      </td>
                      <td>
                        <button
                          class="status-toggle-btn"
                          [class.active-status]="p.isActive"
                          (click)="toggleProductActive(p)"
                        >
                          {{ p.isActive ? 'نشط بالمتجر' : 'مخفي' }}
                        </button>
                      </td>
                      <td>
                        <div class="row-actions">
                          <button class="btn btn-secondary btn-sm" (click)="openEditProductModal(p)">تعديل</button>
                          <button class="btn btn-danger btn-sm" (click)="deleteProduct(p.id)">حذف</button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- TAB 2: CATEGORIES -->
          <div class="tab-content" *ngIf="currentTab === 'categories'">
            <div class="card table-card">
              <div class="table-header">
                <h3>أقسام وتصنيفات المتجر</h3>
                <button class="btn btn-primary btn-sm" (click)="openCategoryModal()">+ إضافة قسم جديد</button>
              </div>

              <div class="table-responsive">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>اسم القسم بالعربية</th>
                      <th>الاسم بالإنجليزية</th>
                      <th>الوصف</th>
                      <th>الحالة</th>
                      <th>إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let c of categories">
                      <td><strong>{{ c.nameAr || c.name }}</strong></td>
                      <td>{{ c.name }}</td>
                      <td>{{ c.description || '-' }}</td>
                      <td>
                        <span class="badge badge-success" *ngIf="c.isActive">نشط</span>
                        <span class="badge badge-danger" *ngIf="!c.isActive">معطل</span>
                      </td>
                      <td>
                        <div class="row-actions">
                          <button class="btn btn-secondary btn-sm" (click)="openEditCategoryModal(c)">تعديل</button>
                          <button class="btn btn-danger btn-sm" (click)="deleteCategory(c.id)">حذف</button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- TAB 3: ORDERS -->
          <div class="tab-content" *ngIf="currentTab === 'orders'">
            <div class="card table-card">
              <div class="table-header">
                <h3>طلبات العملاء (الدفع عند الاستلام كاش)</h3>
              </div>

              <div class="table-responsive">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>رقم الطلب</th>
                      <th>اسم العميل</th>
                      <th>رقم الهاتف</th>
                      <th>عنوان التوصيل</th>
                      <th>الإجمالي</th>
                      <th>حالة الطلب</th>
                      <th>تحديث الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let ord of orders">
                      <td><code>{{ ord.orderNumber }}</code></td>
                      <td><strong>{{ ord.customerName }}</strong></td>
                      <td><span dir="ltr">{{ ord.customerPhone }}</span></td>
                      <td>{{ ord.deliveryAddress }}</td>
                      <td>
                        <strong class="price-tag">
                          <span>{{ ord.totalAmount | number:'1.2-2' }}</span>
                          <span class="price-currency">ج.م</span>
                        </strong>
                      </td>
                      <td>
                        <span class="badge" [ngClass]="getOrderBadgeClass(ord.status)">
                          {{ getOrderStatusArabic(ord.status) }}
                        </span>
                      </td>
                      <td>
                        <select
                          class="form-control status-select"
                          [ngModel]="ord.status"
                          (ngModelChange)="updateOrderStatus(ord.id, $event)"
                        >
                          <option value="PENDING">قيد المراجعة</option>
                          <option value="CONFIRMED">تم التأكيد</option>
                          <option value="COMPLETED">تم التوصيل</option>
                          <option value="CANCELLED">إلغاء الطلب</option>
                        </select>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- TAB 4: MAINTENANCE & REMINDERS -->
          <div class="tab-content" *ngIf="currentTab === 'maintenance'">
            <div class="card table-card">
              <div class="table-header">
                <div>
                  <h3>إعدادات أنواع الصيانة الدورية</h3>
                  <p class="sub-text">تحديد الفواصل الزمنية وعداد الكيلومترات لكل خدمة لحساب التنبيهات تلقائياً.</p>
                </div>
                <div class="header-actions">
                  <button class="btn btn-secondary btn-sm" (click)="triggerReminderSweep()">
                    ⚡ فحص وتوليد التنبيهات الآن
                  </button>
                  <button class="btn btn-primary btn-sm" (click)="openServiceTypeModal()">
                    + نوع صيانة جديد
                  </button>
                </div>
              </div>

              <div class="table-responsive">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>اسم الخدمة بالعربية</th>
                      <th>الاسم بالإنجليزية</th>
                      <th>الفترة الزمنية الافتراضية</th>
                      <th>فترة العداد (كم)</th>
                      <th>الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let st of serviceTypes">
                      <td><strong>{{ st.nameAr || st.name }}</strong></td>
                      <td>{{ st.name }}</td>
                      <td>{{ st.defaultIntervalDays }} يوم ({{ (st.defaultIntervalDays || 0) / 30 | number:'1.0-0' }} شهر)</td>
                      <td>{{ st.defaultIntervalMileage | number }} كم</td>
                      <td>
                        <span class="badge badge-success" *ngIf="st.isActive">نشط</span>
                        <span class="badge badge-danger" *ngIf="!st.isActive">معطل</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal: Add/Edit Product -->
      <div class="modal-backdrop" *ngIf="showProductModal" (click)="showProductModal = false">
        <div class="modal-dialog" (click)="$event.stopPropagation()">
          <h3 class="modal-title">{{ editingProductId ? 'تعديل منتج' : 'إضافة منتج / قطعة غيار / زيت' }}</h3>

          <form (ngSubmit)="saveProduct()">
            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">الاسم بالعربية *</label>
                <input type="text" class="form-control" [(ngModel)]="prodNameAr" name="prodNameAr" placeholder="مثال: زيت محرك تويوتا 5W-30" required />
              </div>
              <div class="form-group half">
                <label class="form-label">الاسم بالإنجليزية *</label>
                <input type="text" class="form-control" [(ngModel)]="prodName" name="prodName" placeholder="Toyota Engine Oil 5W-30" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">القسم / التصنيف *</label>
                <select class="form-control" [(ngModel)]="prodCategoryId" name="prodCategoryId" required>
                  <option *ngFor="let c of categories" [value]="c.id">{{ c.nameAr || c.name }}</option>
                </select>
              </div>
              <div class="form-group half">
                <label class="form-label">الشركة المصنعة / الماركة</label>
                <input type="text" class="form-control" [(ngModel)]="prodBrand" name="prodBrand" placeholder="مثال: Toyota أو Brembo أو Mobil" />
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
                <span>هذا المنتج زيت محرك (تفعيل مواصفات الزيت واللزوجة)</span>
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
              <label class="form-label">الوصف التفصيلي</label>
              <textarea class="form-control" [(ngModel)]="prodDescription" name="prodDescription" rows="2"></textarea>
            </div>

            <div class="modal-error" *ngIf="productModalError">{{ productModalError }}</div>

            <div class="modal-buttons">
              <button type="button" class="btn btn-secondary" (click)="showProductModal = false">إلغاء</button>
              <button type="submit" class="btn btn-primary">{{ editingProductId ? 'حفظ التعديلات' : 'إضافة المنتج' }}</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Modal: Add/Edit Category -->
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

      <!-- Modal: Add Service Type -->
      <div class="modal-backdrop" *ngIf="showServiceTypeModal" (click)="showServiceTypeModal = false">
        <div class="modal-dialog" (click)="$event.stopPropagation()">
          <h3 class="modal-title">إضافة نوع صيانة دورية</h3>

          <form (ngSubmit)="saveServiceType()">
            <div class="form-group">
              <label class="form-label">اسم الخدمة بالعربية *</label>
              <input type="text" class="form-control" [(ngModel)]="stNameAr" name="stNameAr" placeholder="مثال: فحص وتغيير شمعات الاحتراق (بوجيهات)" required />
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
                <label class="form-label">فترة العداد (كم) *</label>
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
    .admin-page {
      padding-top: 2rem;
      padding-bottom: 3rem;
    }

    .admin-login-card {
      max-width: 480px;
      margin: 3rem auto;
      text-align: center;
      padding: 2.5rem;
    }

    .auth-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .auth-desc {
      color: var(--text-secondary);
      font-size: 0.95rem;
      margin-bottom: 1.5rem;
    }

    .bootstrap-alert {
      background: var(--accent-gold-subtle);
      border: 1px solid var(--accent-gold);
      color: var(--accent-gold);
      padding: 0.75rem;
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      margin-bottom: 1.25rem;
      text-align: right;
    }

    .admin-login-form {
      text-align: right;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .admin-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1.5rem;
    }

    .admin-badge {
      background: var(--accent-gold-subtle);
      color: var(--accent-gold);
      border: 1px solid rgba(245, 158, 11, 0.4);
      padding: 0.25rem 0.75rem;
      border-radius: var(--radius-full);
      font-size: 0.8rem;
      font-weight: 800;
      display: inline-block;
      margin-bottom: 0.5rem;
    }

    .admin-title {
      font-size: 1.8rem;
      font-weight: 900;
      color: #fff;
    }

    .admin-sub {
      color: var(--text-secondary);
      font-size: 0.95rem;
      margin-top: 0.25rem;
      max-width: 680px;
    }

    .header-actions {
      display: flex;
      gap: 0.75rem;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2rem;
    }

    .kpi-card {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .kpi-label {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--text-secondary);
    }

    .kpi-val {
      font-size: 2rem;
      font-weight: 900;
      color: #fff;
    }

    .kpi-val.highlight {
      color: var(--accent-gold);
    }

    .kpi-val.alert-val {
      color: var(--status-warning);
    }

    .kpi-sub {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .admin-tabs {
      display: flex;
      gap: 0.5rem;
      border-bottom: 1px solid var(--border-subtle);
      padding-bottom: 0.5rem;
      margin-bottom: 1.5rem;
      overflow-x: auto;
    }

    .admin-tab-btn {
      background: var(--bg-secondary);
      border: 1px solid var(--border-subtle);
      color: var(--text-secondary);
      padding: 0.6rem 1.25rem;
      border-radius: var(--radius-md);
      font-weight: 700;
      font-size: 0.9rem;
      cursor: pointer;
      white-space: nowrap;
      transition: all var(--transition-fast);
    }

    .admin-tab-btn.active {
      background: var(--accent-gold);
      color: #000;
      border-color: var(--accent-gold);
    }

    .table-card {
      padding: 0;
      overflow: hidden;
    }

    .table-header {
      padding: 1.25rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--border-subtle);
      flex-wrap: wrap;
      gap: 1rem;
    }

    .table-search {
      max-width: 320px;
    }

    .table-responsive {
      overflow-x: auto;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      text-align: right;
    }

    .data-table th, .data-table td {
      padding: 0.85rem 1.25rem;
      border-bottom: 1px solid var(--border-subtle);
      font-size: 0.9rem;
    }

    .data-table th {
      background: var(--bg-tertiary);
      color: var(--text-secondary);
      font-weight: 700;
    }

    .table-item-cell {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .table-thumb {
      width: 44px;
      height: 44px;
      object-fit: cover;
      border-radius: var(--radius-sm);
      background: #0b1118;
    }

    .table-item-name {
      font-weight: 700;
      color: #fff;
    }

    .stock-adjust-box {
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }

    .btn-micro {
      background: var(--bg-surface);
      border: 1px solid var(--border-strong);
      color: #fff;
      width: 24px;
      height: 24px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-weight: 700;
    }

    .stock-number {
      font-weight: 800;
      min-width: 24px;
      text-align: center;
    }

    .status-toggle-btn {
      background: var(--status-danger-bg);
      color: var(--status-danger);
      border: 1px solid rgba(239, 68, 68, 0.3);
      padding: 0.2rem 0.6rem;
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
    }

    .status-toggle-btn.active-status {
      background: var(--status-success-bg);
      color: var(--status-success);
      border-color: rgba(16, 185, 129, 0.3);
    }

    .row-actions {
      display: flex;
      gap: 0.4rem;
    }

    .status-select {
      width: auto;
      padding: 0.3rem 0.6rem;
      font-size: 0.85rem;
    }

    .form-row {
      display: flex;
      gap: 1rem;
    }

    .half {
      flex: 1;
    }

    .modal-dialog {
      background: var(--color-surface);
      background-color: #131d27;
      border: 1px solid var(--color-border-strong);
      border-radius: var(--radius-lg);
      padding: 2rem;
      width: 100%;
      max-width: 520px;
      box-sizing: border-box;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.9);
    }

    .modal-title {
      font-size: 1.25rem;
      font-weight: 900;
      color: #fff;
      margin-bottom: 1.25rem;
    }

    .modal-buttons {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      margin-top: 1.5rem;
    }

    .modal-error {
      background: var(--status-danger-bg);
      color: var(--status-danger);
      padding: 0.5rem 0.75rem;
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      margin-top: 0.5rem;
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  productService = inject(ProductService);
  orderService = inject(OrderService);
  maintenanceService = inject(MaintenanceService);
  authService = inject(AuthService);
  cdr = inject(ChangeDetectorRef);

  currentTab: 'products' | 'categories' | 'orders' | 'maintenance' = 'products';
  products: Product[] = [];
  categories: Category[] = [];
  orders: Order[] = [];
  serviceTypes: MaintenanceServiceType[] = [];

  hasAdmin: boolean | null = null;
  loading = false;
  loginError = '';
  loginSuccess = '';

  adminLoginData: LoginRequest = {
    username: '',
    password: ''
  };

  adminRegData: RegisterRequest = {
    username: '',
    email: '',
    password: '',
    fullName: '',
    phone: ''
  };

  productSearch = '';

  // Product modal
  showProductModal = false;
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

  // Category modal
  showCategoryModal = false;
  editingCategoryId: number | null = null;
  catName = '';
  catNameAr = '';
  catDesc = '';

  // Service type modal
  showServiceTypeModal = false;
  stName = '';
  stNameAr = '';
  stDays = 180;
  stMileage = 10000;

  ngOnInit(): void {
    this.authService.checkHasAdmin().subscribe({
      next: res => {
        if (res.data) {
          this.hasAdmin = res.data.hasAdmin;
        }
      }
    });

    if (this.authService.isAdmin()) {
      this.loadAdminData();
    }
  }

  submitAdminAuth(): void {
    this.loading = true;
    this.loginError = '';
    this.loginSuccess = '';

    if (this.hasAdmin === false) {
      this.adminRegData.username = this.adminLoginData.username;
      this.adminRegData.password = this.adminLoginData.password;
      this.adminRegData.phone = '01000000000';

      this.authService.bootstrapAdmin(this.adminRegData).subscribe({
        next: () => {
          this.loading = false;
          this.hasAdmin = true;
          this.loadAdminData();
        },
        error: err => {
          this.loading = false;
          this.loginError = err.error?.message || 'تعذر إنشاء حساب المدير';
        }
      });
    } else {
      this.authService.login(this.adminLoginData).subscribe({
        next: () => {
          this.loading = false;
          if (this.authService.isAdmin()) {
            this.loadAdminData();
          } else {
            this.loginError = 'هذا الحساب ليس لديه صلاحيات مسؤول النظام';
          }
        },
        error: err => {
          this.loading = false;
          this.loginError = err.error?.message || 'بيانات الدخول غير صحيحة';
        }
      });
    }
  }

  loadAdminData(): void {
    this.productService.getAllProductsAdmin().subscribe({
      next: res => {
        if (res.data) {
          this.products = res.data;
          this.cdr.markForCheck();
        }
      }
    });

    this.productService.getAllCategoriesAdmin().subscribe({
      next: res => {
        if (res.data) {
          this.categories = res.data;
          if (this.categories.length > 0) {
            this.prodCategoryId = this.categories[0].id;
          }
          this.cdr.markForCheck();
        }
      }
    });

    this.orderService.getAllOrdersAdmin().subscribe({
      next: res => {
        if (res.data) {
          this.orders = res.data;
          this.cdr.markForCheck();
        }
      }
    });

    this.maintenanceService.getAllServiceTypesAdmin().subscribe({
      next: res => {
        if (res.data) {
          this.serviceTypes = res.data;
          this.cdr.markForCheck();
        }
      }
    });
  }

  totalStockUnits(): number {
    return this.products.reduce((sum, p) => sum + p.stockQuantity, 0);
  }

  totalInventoryValue(): number {
    return this.products.reduce((sum, p) => sum + (p.price * p.stockQuantity), 0);
  }

  pendingOrdersCount(): number {
    return this.orders.filter(o => o.status === 'PENDING').length;
  }

  filteredAdminProducts(): Product[] {
    if (!this.productSearch.trim()) return this.products;
    const q = this.productSearch.toLowerCase().trim();
    return this.products.filter(p =>
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.nameAr && p.nameAr.toLowerCase().includes(q)) ||
      (p.partNumber && p.partNumber.toLowerCase().includes(q))
    );
  }

  openAddProductModal(): void {
    this.editingProductId = null;
    this.prodName = '';
    this.prodNameAr = '';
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
          this.loadAdminData();
        },
        error: err => {
          this.productModalError = err.error?.message || 'تعذر تعديل المنتج';
        }
      });
    } else {
      this.productService.createProduct(req).subscribe({
        next: () => {
          this.showProductModal = false;
          this.loadAdminData();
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
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => this.loadAdminData()
      });
    }
  }

  openCategoryModal(): void {
    this.editingCategoryId = null;
    this.catName = '';
    this.catNameAr = '';
    this.catDesc = '';
    this.showCategoryModal = true;
  }

  openEditCategoryModal(c: Category): void {
    this.editingCategoryId = c.id;
    this.catName = c.name;
    this.catNameAr = c.nameAr || '';
    this.catDesc = c.description || '';
    this.showCategoryModal = true;
  }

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
          this.loadAdminData();
        }
      });
    } else {
      this.productService.createCategory(cat).subscribe({
        next: () => {
          this.showCategoryModal = false;
          this.loadAdminData();
        }
      });
    }
  }

  deleteCategory(id: number): void {
    if (confirm('هل أنت متأكد من حذف هذا القسم؟')) {
      this.productService.deleteCategory(id).subscribe({
        next: () => this.loadAdminData()
      });
    }
  }

  updateOrderStatus(orderId: number, status: any): void {
    this.orderService.updateOrderStatus(orderId, status).subscribe({
      next: () => this.loadAdminData()
    });
  }

  openServiceTypeModal(): void {
    this.stName = '';
    this.stNameAr = '';
    this.stDays = 180;
    this.stMileage = 10000;
    this.showServiceTypeModal = true;
  }

  saveServiceType(): void {
    const st: Partial<MaintenanceServiceType> = {
      name: this.stName.trim() || this.stNameAr.trim(),
      nameAr: this.stNameAr.trim() || undefined,
      defaultIntervalDays: this.stDays,
      defaultIntervalMileage: this.stMileage,
      isActive: true
    };

    this.maintenanceService.createServiceType(st).subscribe({
      next: () => {
        this.showServiceTypeModal = false;
        this.loadAdminData();
      }
    });
  }

  triggerReminderSweep(): void {
    this.maintenanceService.triggerReminderSweep().subscribe({
      next: res => {
        alert(`تم فحص جدول الصيانة بنجاح! تم إنشاء ${res.data?.notificationsCreated || 0} تنبيه صيانة جديد.`);
      }
    });
  }

  getOrderBadgeClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'badge-gold';
      case 'CONFIRMED': return 'badge-blue';
      case 'COMPLETED': return 'badge-success';
      case 'CANCELLED': return 'badge-danger';
      default: return '';
    }
  }

  getOrderStatusArabic(status: string): string {
    switch (status) {
      case 'PENDING': return 'قيد المراجعة';
      case 'CONFIRMED': return 'تم التأكيد';
      case 'COMPLETED': return 'تم التوصيل';
      case 'CANCELLED': return 'ملغي';
      default: return status;
    }
  }

  getImageUrl(product: Product): string {
    if (product.imageUrl && product.imageUrl.startsWith('data:image')) {
      return product.imageUrl;
    }
    return product.imageUrl || ImageHelper.getFallbackImage(product.partNumber || product.name, product.categoryName, product.isOil);
  }
}
