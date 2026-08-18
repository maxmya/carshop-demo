import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="navbar">
      <div class="container navbar-inner">
        <!-- Brand Logo -->
        <div class="nav-brand" (click)="onNavigate('customer')">
          <div class="brand-badge">الأهرام</div>
          <div class="brand-text">
            <span class="brand-title">قطع غيار وزيوت</span>
            <span class="brand-sub">ورشة وخدمات معتمدة</span>
          </div>
        </div>

        <!-- Navigation Links -->
        <nav class="nav-links">
          <button
            type="button"
            class="nav-link-btn"
            [class.active]="activeTab === 'catalog'"
            (click)="setTab('catalog')"
          >
            الكتالوج والمنتجات
          </button>

          <button
            *ngIf="authService.isLoggedIn()"
            type="button"
            class="nav-link-btn"
            [class.active]="activeTab === 'vehicles'"
            (click)="setTab('vehicles')"
          >
            سياراتي
          </button>

          <button
            *ngIf="authService.isLoggedIn()"
            type="button"
            class="nav-link-btn"
            [class.active]="activeTab === 'maintenance'"
            (click)="setTab('maintenance')"
          >
            جدول الصيانة والتنبيهات
          </button>

          <button
            *ngIf="authService.isLoggedIn()"
            type="button"
            class="nav-link-btn"
            [class.active]="activeTab === 'orders'"
            (click)="setTab('orders')"
          >
            طلباتي
          </button>

          <button
            type="button"
            class="nav-link-btn admin-link"
            [class.active]="activeTab === 'admin'"
            (click)="setTab('admin')"
          >
            <span class="admin-icon">⚙️</span>
            لوحة الإدارة
          </button>
        </nav>

        <!-- Nav Right Controls -->
        <div class="nav-actions">
          <!-- Cart Button -->
          <button
            type="button"
            class="cart-trigger-btn"
            (click)="openCart()"
            title="سلة المشتريات"
          >
            <span class="cart-icon">🛒</span>
            <span class="cart-label">السلة</span>
            <span class="cart-count-badge" *ngIf="cartCount() > 0">{{ cartCount() }}</span>
          </button>

          <!-- User Badge & Auth trigger -->
          <div class="user-pill" *ngIf="authService.currentUser() as user; else guestTpl">
            <div class="user-avatar" [class.admin-avatar]="user.role === 'ROLE_ADMIN'">
              {{ user.role === 'ROLE_ADMIN' ? 'مدير' : 'عميل' }}
            </div>
            <div class="user-info">
              <span class="user-name">{{ user.fullName || user.username }}</span>
              <span class="user-role-tag" [class.admin-tag]="user.role === 'ROLE_ADMIN'">
                {{ user.role === 'ROLE_ADMIN' ? 'مسؤول النظام' : 'حساب عميل' }}
              </span>
            </div>
            <button class="logout-btn" (click)="logout()" title="تسجيل الخروج">
              🚪
            </button>
          </div>

          <ng-template #guestTpl>
            <button class="btn btn-primary btn-sm" (click)="openAuthModal()">
              تسجيل الدخول
            </button>
          </ng-template>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      background-color: rgba(18, 24, 32, 0.95);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border-subtle);
      position: sticky;
      top: 0;
      z-index: 500;
      padding: 0.75rem 0;
    }

    .navbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
    }

    .nav-brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      cursor: pointer;
      user-select: none;
    }

    .brand-badge {
      background: linear-gradient(135deg, var(--accent-gold), #d97706);
      color: #000;
      font-size: 0.85rem;
      font-weight: 900;
      padding: 0.35rem 0.65rem;
      border-radius: var(--radius-sm);
    }

    .brand-text {
      display: flex;
      flex-direction: column;
    }

    .brand-title {
      font-size: 1.1rem;
      font-weight: 800;
      color: #fff;
    }

    .brand-sub {
      font-size: 0.75rem;
      color: var(--accent-gold);
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .nav-link-btn {
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-secondary);
      padding: 0.45rem 0.85rem;
      border-radius: var(--radius-md);
      font-weight: 700;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all var(--transition-fast);
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }

    .nav-link-btn:hover {
      color: #fff;
      background: var(--bg-tertiary);
    }

    .nav-link-btn.active {
      color: var(--accent-gold);
      background: var(--bg-surface);
      border-color: rgba(245, 158, 11, 0.3);
    }

    .nav-link-btn.admin-link {
      color: var(--accent-blue);
    }

    .nav-link-btn.admin-link.active {
      color: var(--accent-blue);
      border-color: rgba(56, 189, 248, 0.3);
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .cart-trigger-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background-color: var(--bg-tertiary);
      border: 1px solid var(--border-subtle);
      color: #fff;
      padding: 0.45rem 1rem;
      border-radius: var(--radius-md);
      cursor: pointer;
      font-weight: 700;
      font-size: 0.9rem;
      transition: all var(--transition-fast);
    }

    .cart-trigger-btn:hover {
      border-color: var(--accent-gold);
      background-color: var(--bg-surface);
    }

    .cart-count-badge {
      background-color: var(--accent-gold);
      color: #000;
      font-size: 0.75rem;
      font-weight: 900;
      border-radius: var(--radius-full);
      padding: 0.1rem 0.5rem;
      min-width: 20px;
      text-align: center;
    }

    .user-pill {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      background-color: var(--bg-tertiary);
      border: 1px solid var(--border-subtle);
      padding: 0.25rem 0.6rem 0.25rem 0.35rem;
      border-radius: var(--radius-full);
    }

    .user-avatar {
      padding: 0.2rem 0.5rem;
      border-radius: var(--radius-full);
      background-color: #2563eb;
      color: #fff;
      font-size: 0.75rem;
      font-weight: 800;
    }

    .user-avatar.admin-avatar {
      background: linear-gradient(135deg, var(--accent-gold), #ea580c);
      color: #000;
    }

    .user-info {
      display: flex;
      flex-direction: column;
    }

    .user-name {
      font-size: 0.8rem;
      font-weight: 700;
      color: #fff;
    }

    .user-role-tag {
      font-size: 0.65rem;
      color: var(--accent-blue);
    }

    .user-role-tag.admin-tag {
      color: var(--accent-gold);
    }

    .logout-btn {
      background: transparent;
      border: none;
      font-size: 1.1rem;
      cursor: pointer;
      padding: 0.2rem;
      border-radius: var(--radius-sm);
    }

    @media (max-width: 900px) {
      .nav-links {
        display: none;
      }
      .brand-sub {
        display: none;
      }
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);
  cartService = inject(CartService);

  activeTab: 'catalog' | 'vehicles' | 'maintenance' | 'orders' | 'admin' = 'catalog';

  @Output() viewChange = new EventEmitter<'catalog' | 'vehicles' | 'maintenance' | 'orders' | 'admin'>();
  @Output() openAuth = new EventEmitter<void>();

  cartCount = () => this.cartService.itemCount();

  setTab(tab: 'catalog' | 'vehicles' | 'maintenance' | 'orders' | 'admin'): void {
    this.activeTab = tab;
    this.viewChange.emit(tab);
  }

  onNavigate(view: 'customer' | 'admin'): void {
    this.setTab(view === 'admin' ? 'admin' : 'catalog');
  }

  openCart(): void {
    this.cartService.openCart();
  }

  openAuthModal(): void {
    this.openAuth.emit();
  }

  logout(): void {
    this.authService.logout();
    this.setTab('catalog');
  }
}
