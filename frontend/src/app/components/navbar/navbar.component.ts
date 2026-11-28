import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';

export type AppTab = 'catalog' | 'vehicles' | 'maintenance' | 'orders' | 'admin' | 'vendor';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="navbar" [class.admin-mode-bar]="isPortalTab">
      <div class="container nav-inner">
        <!-- Brand Logo & Name Placeholder -->
        <div class="nav-brand" (click)="selectTab(isPortalTab ? currentTab : 'catalog')">
          <div class="brand-badge">[LOGO]</div>
          <div class="brand-text">
            <span class="brand-title">مركز وقطع غيار السيارات</span>
            <span class="brand-sub" *ngIf="!isPortalTab">قطع غيار وزيوت وصيانة سيارات</span>
            <span class="brand-sub admin-sub-badge" *ngIf="currentTab === 'admin'">لوحة تحكم وإدارة المتجر</span>
            <span class="brand-sub admin-sub-badge" *ngIf="currentTab === 'vendor'">بوابة التجار - Vendor Portal</span>
          </div>
        </div>

        <!-- Navigation Links: ONLY rendered in Customer Mode -->
        <nav class="nav-links" *ngIf="!isPortalTab">
          <button
            type="button"
            class="nav-link"
            [class.active]="currentTab === 'catalog'"
            (click)="selectTab('catalog')"
          >
            الكتالوج والقطع
          </button>
          <button
            type="button"
            class="nav-link"
            [class.active]="currentTab === 'vehicles'"
            (click)="selectTab('vehicles')"
          >
            مرآب سياراتي
          </button>
          <button
            type="button"
            class="nav-link"
            [class.active]="currentTab === 'maintenance'"
            (click)="selectTab('maintenance')"
          >
            جدول الصيانة والزيوت
          </button>
          <button
            type="button"
            class="nav-link"
            [class.active]="currentTab === 'orders'"
            (click)="selectTab('orders')"
          >
            طلباتي
          </button>
        </nav>

        <!-- Admin Mode Center Label -->
        <div class="admin-mode-indicator" *ngIf="currentTab === 'admin'">
          <span class="admin-indicator-pill">⚙️ بيئة الإدارة والعمليات الداخلية</span>
        </div>

        <!-- Vendor Mode Center Label -->
        <div class="admin-mode-indicator vendor-mode-indicator" *ngIf="currentTab === 'vendor'">
          <span class="admin-indicator-pill">🏪 بوابة التاجر - إدارة متجري</span>
        </div>

        <!-- Right / Action Controls -->
        <div class="nav-actions">
          <!-- In Customer Mode: Show Admin Portal Link if Admin -->
          <button
            *ngIf="!isPortalTab && authService.isAdmin()"
            type="button"
            class="portal-btn"
            (click)="selectTab('admin')"
          >
            ⚙️ لوحة الإدارة
          </button>

          <!-- In Customer Mode: Show Vendor Portal Link if Vendor -->
          <button
            *ngIf="!isPortalTab && authService.isVendor()"
            type="button"
            class="portal-btn vendor-portal-btn"
            (click)="selectTab('vendor')"
          >
            🏪 بوابة التاجر
          </button>

          <!-- In Admin / Vendor Mode: Show Return to Storefront preview button -->
          <button
            *ngIf="isPortalTab"
            type="button"
            class="btn btn-secondary btn-sm"
            (click)="selectTab('catalog')"
          >
            👁️ معاينة المتجر للعملاء
          </button>

          <!-- Shopping Cart Trigger (COD) - ONLY shown in customer mode -->
          <button
            *ngIf="!isPortalTab"
            type="button"
            class="cart-btn"
            (click)="cartService.openCart()"
          >
            <span class="cart-icon">🛒</span>
            <span class="cart-label">السلة</span>
            <span class="cart-badge" *ngIf="cartService.itemCount() > 0">
              {{ cartService.itemCount() }}
            </span>
          </button>

          <!-- Auth Button -->
          <div class="auth-controls" *ngIf="!authService.isLoggedIn()">
            <button type="button" class="btn btn-secondary btn-sm" (click)="openAuth.emit()">
              تسجيل الدخول
            </button>
          </div>

          <div class="user-profile-menu" *ngIf="authService.isLoggedIn()">
            <span class="user-name">{{ authService.currentUser()?.fullName || authService.currentUser()?.username }}</span>
            <button type="button" class="logout-btn" (click)="onLogout()">خروج</button>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      background-color: var(--color-surface);
      border-bottom: 1px solid var(--color-border);
      position: sticky;
      top: 0;
      z-index: 900;
    }

    .navbar.admin-mode-bar {
      border-bottom: 2px solid var(--color-primary);
      background-color: var(--color-surface);
    }

    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 70px;
      gap: 1rem;
    }

    .nav-brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      cursor: pointer;
    }

    .brand-badge {
      background-color: var(--color-primary-subtle);
      border: 1px solid var(--color-border-strong);
      color: var(--color-primary);
      padding: 0.35rem 0.65rem;
      border-radius: var(--radius-sm);
      font-weight: 900;
      font-size: 0.85rem;
      letter-spacing: 0.05em;
    }

    .brand-text {
      display: flex;
      flex-direction: column;
    }

    .brand-title {
      font-weight: 900;
      font-size: 1.1rem;
      color: var(--color-text);
      line-height: 1.2;
    }

    .brand-sub {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    .admin-sub-badge {
      color: var(--color-primary);
      font-weight: 700;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .nav-link {
      background: transparent;
      border: none;
      color: var(--color-text-secondary);
      font-weight: 700;
      font-size: 0.9rem;
      padding: 0.5rem 0.75rem;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .nav-link:hover {
      color: var(--color-text);
      background-color: var(--color-surface-hover);
    }

    .nav-link.active {
      color: var(--color-primary);
      background-color: var(--color-primary-subtle);
    }

    .admin-mode-indicator {
      display: flex;
      align-items: center;
    }

    .admin-indicator-pill {
      background-color: var(--color-primary-subtle);
      border: 1px solid var(--color-border);
      color: var(--color-primary);
      padding: 0.35rem 0.85rem;
      border-radius: var(--radius-full);
      font-size: 0.85rem;
      font-weight: 800;
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .portal-btn {
      background-color: var(--color-surface-hover);
      border: 1px solid var(--color-border);
      color: var(--color-text-secondary);
      font-size: 0.85rem;
      font-weight: 700;
      padding: 0.4rem 0.8rem;
      border-radius: var(--radius-base);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .portal-btn:hover {
      border-color: var(--color-primary);
      color: var(--color-primary);
    }

    .cart-btn {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      background-color: var(--color-surface-hover);
      border: 1px solid var(--color-border);
      color: var(--color-text);
      padding: 0.45rem 0.85rem;
      border-radius: var(--radius-base);
      cursor: pointer;
      font-weight: 700;
      position: relative;
    }

    .cart-btn:hover {
      border-color: var(--color-primary);
    }

    .cart-badge {
      background-color: var(--color-primary);
      color: #ffffff;
      font-size: 0.75rem;
      font-weight: 900;
      padding: 0.1rem 0.45rem;
      border-radius: var(--radius-full);
    }

    .user-profile-menu {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .user-name {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--color-text-secondary);
    }

    .logout-btn {
      background: transparent;
      border: 1px solid var(--color-border);
      color: var(--color-error);
      font-size: 0.75rem;
      padding: 0.25rem 0.5rem;
      border-radius: var(--radius-sm);
      cursor: pointer;
    }

    .logout-btn:hover {
      background-color: var(--color-error-bg);
    }

    @media (max-width: 900px) {
      .nav-links {
        display: none;
      }
      .admin-mode-indicator {
        display: none;
      }
    }
  `]
})
export class NavbarComponent {
  @Input() currentTab: AppTab = 'catalog';
  @Output() viewChange = new EventEmitter<AppTab>();
  @Output() openAuth = new EventEmitter<void>();

  cartService = inject(CartService);
  authService = inject(AuthService);

  /** Admin and vendor portals hide the customer storefront chrome (nav links, cart). */
  get isPortalTab(): boolean {
    return this.currentTab === 'admin' || this.currentTab === 'vendor';
  }

  selectTab(tab: AppTab): void {
    this.currentTab = tab;
    this.viewChange.emit(tab);
  }

  onLogout(): void {
    this.authService.logout();
    this.selectTab('catalog');
  }
}
