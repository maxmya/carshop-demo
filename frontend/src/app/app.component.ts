import { Component, inject, effect, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent, AppTab } from './components/navbar/navbar.component';
import { CustomerCatalogComponent } from './components/customer-catalog/customer-catalog.component';
import { CustomerVehiclesComponent } from './components/customer-vehicles/customer-vehicles.component';
import { CustomerMaintenanceComponent } from './components/customer-maintenance/customer-maintenance.component';
import { CustomerOrdersComponent } from './components/customer-orders/customer-orders.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { VendorDashboardComponent } from './components/vendor-dashboard/vendor-dashboard.component';
import { CartDrawerComponent } from './components/cart-drawer/cart-drawer.component';
import { AuthModalComponent } from './components/auth-modal/auth-modal.component';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    CustomerCatalogComponent,
    CustomerVehiclesComponent,
    CustomerMaintenanceComponent,
    CustomerOrdersComponent,
    AdminDashboardComponent,
    VendorDashboardComponent,
    CartDrawerComponent,
    AuthModalComponent
  ],
  template: `
    <div class="app-layout">
      <!-- Global Navigation -->
      <app-navbar
        [currentTab]="activeTab"
        (viewChange)="onViewChange($event)"
        (openAuth)="showAuthModal = true"
      ></app-navbar>

      <!-- Active Content View -->
      <main class="main-content">
        <app-customer-catalog *ngIf="activeTab === 'catalog'"></app-customer-catalog>
        <app-customer-vehicles *ngIf="activeTab === 'vehicles'"></app-customer-vehicles>
        <app-customer-maintenance *ngIf="activeTab === 'maintenance'"></app-customer-maintenance>
        <app-customer-orders *ngIf="activeTab === 'orders'"></app-customer-orders>
        <app-admin-dashboard *ngIf="activeTab === 'admin'"></app-admin-dashboard>
        <app-vendor-dashboard *ngIf="activeTab === 'vendor'"></app-vendor-dashboard>
      </main>

      <!-- Global Slide-Over Shopping Cart Drawer (Cash on Delivery Checkout) -->
      <app-cart-drawer></app-cart-drawer>

      <!-- Global Authentication Modal -->
      <app-auth-modal
        *ngIf="showAuthModal"
        (closeDialog)="showAuthModal = false"
        (loginSuccess)="onAuthSuccess()"
      ></app-auth-modal>

      <!-- Customer Storefront Footer -->
      <footer class="app-footer" *ngIf="activeTab !== 'admin' && activeTab !== 'vendor'">
        <div class="container footer-inner">
          <div class="footer-about">
            <div class="footer-brand">مركز وقطع غيار السيارات</div>
            <p class="footer-desc">
              توفير قطع الغيار المعتمدة وزيوت المحركات وخدمات تسجيل الصيانة وتتبع العداد بنظام الدفع عند الاستلام كاش.
            </p>
          </div>

          <div class="footer-links">
            <div class="footer-col">
              <h4>روابط سريعة</h4>
              <ul>
                <li><a (click)="activeTab = 'catalog'">الكتالوج والمنتجات</a></li>
                <li><a (click)="activeTab = 'vehicles'">مرآب سياراتي</a></li>
                <li><a (click)="activeTab = 'maintenance'">جدول الصيانة والزيوت</a></li>
                <li><a (click)="activeTab = 'orders'">سجل طلباتي</a></li>
                <li *ngIf="!authService.isVendor()"><a (click)="openSellWithUs()" class="sell-with-us-link">🏪 بيع معنا - Sell with us</a></li>
                <li *ngIf="authService.isVendor()"><a (click)="onViewChange('vendor')" class="sell-with-us-link">🏪 بوابة التاجر</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>معلومات التواصل والدعم</h4>
              <ul>
                <li><span>📍 القاهرة، جمهورية مصر العربية</span></li>
                <li><span>📞 01000000000</span></li>
                <li><span>💬 01000000000</span></li>
                <li><span>💵 الدفع كاش عند استلام الشحنة</span></li>
              </ul>
            </div>
          </div>
        </div>

        <div class="footer-bottom container">
          <span>&copy; 2026 مركز وقطع غيار السيارات. جميع الحقوق محفوظة.</span>
          <div class="footer-bottom-actions">
            <a (click)="activeTab = 'admin'" class="admin-discreet-link">دخول الإدارة</a>
            <span class="tech-tag">Spring Boot 3 + Angular 22 + PostgreSQL + Liquibase</span>
          </div>
        </div>
      </footer>

      <!-- Admin Compact Footer -->
      <footer class="admin-portal-footer" *ngIf="activeTab === 'admin'">
        <div class="container admin-footer-inner">
          <span class="admin-footer-text">لوحة إدارة المتجر &copy; 2026 مركز وقطع غيار السيارات — بيئة إدارة العمليات الداخلية</span>
          <a (click)="activeTab = 'catalog'" class="store-return-link">👁️ العودة لمعاينة المتجر العام</a>
        </div>
      </footer>

      <!-- Vendor Portal Compact Footer -->
      <footer class="admin-portal-footer vendor-portal-footer" *ngIf="activeTab === 'vendor'">
        <div class="container admin-footer-inner">
          <span class="admin-footer-text">بوابة التجار &copy; 2026 مركز وقطع غيار السيارات — إدارة متجرك ومنتجاتك وطلباتك</span>
          <a (click)="activeTab = 'catalog'" class="store-return-link">👁️ العودة لمعاينة المتجر العام</a>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .app-layout {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background-color: var(--color-bg);
    }

    .main-content {
      flex: 1;
    }

    .app-footer {
      background-color: var(--color-surface);
      border-top: 1px solid var(--color-border);
      padding: 3rem 0 1.5rem;
      margin-top: auto;
    }

    .footer-inner {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 3rem;
      margin-bottom: 2rem;
    }

    .footer-brand {
      font-weight: 900;
      font-size: 1.15rem;
      color: var(--color-primary);
      margin-bottom: 0.75rem;
    }

    .footer-desc {
      color: var(--color-text-secondary);
      font-size: 0.9rem;
      line-height: 1.6;
    }

    .footer-links {
      display: flex;
      gap: 3rem;
    }

    .footer-col h4 {
      font-size: 0.95rem;
      font-weight: 800;
      color: var(--color-text);
      margin-bottom: 0.75rem;
    }

    .footer-col ul {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      font-size: 0.85rem;
      color: var(--color-text-secondary);
    }

    .footer-col a {
      cursor: pointer;
      transition: color var(--transition-fast);
    }

    .footer-col a:hover {
      color: var(--color-primary);
    }

    .footer-bottom {
      border-top: 1px solid var(--color-border-subtle);
      padding-top: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.8rem;
      color: var(--color-text-muted);
      flex-wrap: wrap;
      gap: 1rem;
    }

    .footer-bottom-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .admin-discreet-link {
      font-size: 0.75rem;
      color: var(--color-text-muted);
      cursor: pointer;
      text-decoration: underline;
      transition: color var(--transition-fast);
    }

    .admin-discreet-link:hover {
      color: var(--color-primary);
    }

    .tech-tag {
      font-family: var(--font-mono);
      color: var(--color-primary);
      background: var(--color-surface-hover);
      padding: 0.2rem 0.6rem;
      border-radius: var(--radius-sm);
      border: 1px solid var(--color-border);
    }

    .admin-portal-footer {
      background-color: var(--color-surface);
      border-top: 1px solid var(--color-border);
      padding: 1.25rem 0;
      margin-top: auto;
    }

    .admin-footer-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.85rem;
      color: var(--color-text-secondary);
      flex-wrap: wrap;
      gap: 1rem;
    }

    .admin-footer-text {
      font-weight: 700;
    }

    .sell-with-us-link {
      color: var(--color-primary);
      font-weight: 700;
    }

    .store-return-link {
      color: var(--color-primary);
      font-weight: 700;
      cursor: pointer;
      text-decoration: underline;
    }

    .store-return-link:hover {
      color: var(--color-primary-hover);
    }

    @media (max-width: 768px) {
      .footer-inner {
        grid-template-columns: 1fr;
        gap: 1.5rem;
      }
      .footer-links {
        flex-direction: column;
        gap: 1.5rem;
      }
    }
  `]
})
export class AppComponent {
  authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  activeTab: AppTab = 'catalog';
  showAuthModal = false;

  /** Last seen vendor state, so a fresh vendor session (login or vendor signup) lands on the portal. */
  private wasVendor: boolean;

  constructor() {
    this.wasVendor = this.authService.isVendor();

    effect(() => {
      const isAdmin = this.authService.isAdmin();
      const isVendor = this.authService.isVendor();
      const isLoggedIn = this.authService.isLoggedIn();

      if (!isAdmin && this.activeTab === 'admin') {
        this.activeTab = 'catalog';
      }

      if (!isVendor && this.activeTab === 'vendor') {
        this.activeTab = 'catalog';
      }

      // Vendor signup sets the session without emitting loginSuccess, so catch the transition here.
      if (isVendor && !this.wasVendor) {
        this.activeTab = 'vendor';
      }
      this.wasVendor = isVendor;
      // Tab changes made from this effect are not template events, so request a re-render explicitly.
      this.cdr.markForCheck();

      if (!isLoggedIn && (this.activeTab === 'vehicles' || this.activeTab === 'maintenance' || this.activeTab === 'orders' || this.activeTab === 'admin' || this.activeTab === 'vendor')) {
        this.activeTab = 'catalog';
      }
    });
  }

  onViewChange(tab: AppTab): void {
    if (tab === 'admin' && !this.authService.isAdmin()) {
      this.showAuthModal = true;
      return;
    }
    if (tab === 'vendor' && !this.authService.isVendor()) {
      this.showAuthModal = true;
      return;
    }
    if ((tab === 'vehicles' || tab === 'maintenance' || tab === 'orders') && !this.authService.isLoggedIn()) {
      this.showAuthModal = true;
      return;
    }
    this.activeTab = tab;
  }

  onAuthSuccess(): void {
    if (this.authService.isAdmin()) {
      this.activeTab = 'admin';
    } else if (this.authService.isVendor()) {
      this.activeTab = 'vendor';
    }
  }

  /** Storefront footer "Sell with us" link: opens the auth modal, which offers the vendor signup mode. */
  openSellWithUs(): void {
    this.showAuthModal = true;
  }
}
