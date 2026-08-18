import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar/navbar.component';
import { CustomerCatalogComponent } from './components/customer-catalog/customer-catalog.component';
import { CustomerVehiclesComponent } from './components/customer-vehicles/customer-vehicles.component';
import { CustomerMaintenanceComponent } from './components/customer-maintenance/customer-maintenance.component';
import { CustomerOrdersComponent } from './components/customer-orders/customer-orders.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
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
    CartDrawerComponent,
    AuthModalComponent
  ],
  template: `
    <div class="app-layout">
      <!-- Global Navigation -->
      <app-navbar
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
      </main>

      <!-- Global Slide-Over Shopping Cart Drawer (Cash on Delivery Checkout) -->
      <app-cart-drawer></app-cart-drawer>

      <!-- Global Authentication Modal -->
      <app-auth-modal
        *ngIf="showAuthModal"
        (closeDialog)="showAuthModal = false"
      ></app-auth-modal>

      <!-- Global Footer -->
      <footer class="app-footer">
        <div class="container footer-inner">
          <div class="footer-about">
            <div class="footer-brand">متجر وورشة الأهرام لقطع غيار السيارات والزيوت</div>
            <p class="footer-desc">
              خدمة توفير قطع الغيار الأصلية المعتمدة وزيوت المحركات المستوردة مع خدمات الفحص والصيانة الدورية والتوصيل لكافة المحافظات بنظام الدفع عند الاستلام كاش.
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
              </ul>
            </div>

            <div class="footer-col">
              <h4>خدمة العملاء والدعم</h4>
              <ul>
                <li><span>📍 مصر - القاهرة / الجيزة / الإسكندرية</span></li>
                <li><span>📞 هاتف المتجر: 01000000000</span></li>
                <li><span>💵 الدفع كاش عند استلام الشحنة</span></li>
                <li><a href="https://facebook.com" target="_blank" rel="noopener">🌐 صفحة الفيسبوك الرسمية</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div class="footer-bottom container">
          <span>&copy; 2026 متجر وورشة الأهرام. جميع الحقوق محفوظة.</span>
          <span class="tech-tag">Spring Boot 3.4 + Angular 22 + Java 25 (Zero Demo Data)</span>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .app-layout {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background-color: var(--bg-primary);
    }

    .main-content {
      flex: 1;
    }

    .app-footer {
      background-color: var(--bg-secondary);
      border-top: 1px solid var(--border-subtle);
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
      color: var(--accent-gold);
      margin-bottom: 0.75rem;
    }

    .footer-desc {
      color: var(--text-secondary);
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
      color: #fff;
      margin-bottom: 0.75rem;
    }

    .footer-col ul {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      font-size: 0.85rem;
      color: var(--text-secondary);
    }

    .footer-col a {
      cursor: pointer;
      transition: color var(--transition-fast);
    }

    .footer-col a:hover {
      color: var(--accent-gold);
    }

    .footer-bottom {
      border-top: 1px solid var(--border-subtle);
      padding-top: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.8rem;
      color: var(--text-muted);
      flex-wrap: wrap;
      gap: 1rem;
    }

    .tech-tag {
      font-family: var(--font-mono);
      color: var(--accent-gold);
      background: var(--bg-tertiary);
      padding: 0.2rem 0.6rem;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-subtle);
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

  activeTab: 'catalog' | 'vehicles' | 'maintenance' | 'orders' | 'admin' = 'catalog';
  showAuthModal = false;

  onViewChange(tab: 'catalog' | 'vehicles' | 'maintenance' | 'orders' | 'admin'): void {
    this.activeTab = tab;
  }
}
