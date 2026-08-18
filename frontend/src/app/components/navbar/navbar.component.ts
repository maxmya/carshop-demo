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
        <!-- Brand -->
        <div class="nav-brand" (click)="onNavigate('customer')">
          <div class="brand-badge">APEX</div>
          <span class="brand-title">CARSHOP<span class="brand-sub">PRO</span></span>
        </div>

        <!-- Role Mode Switcher -->
        <div class="role-switcher">
          <button
            type="button"
            class="role-btn"
            [class.active]="currentRole() === 'ROLE_CUSTOMER'"
            (click)="switchRole('ROLE_CUSTOMER')"
          >
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            Customer Store
          </button>

          <button
            type="button"
            class="role-btn"
            [class.active]="currentRole() === 'ROLE_ADMIN'"
            (click)="switchRole('ROLE_ADMIN')"
          >
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
            Admin Management
          </button>
        </div>

        <!-- Nav Right Controls -->
        <div class="nav-actions">
          <!-- Cart Button (Customer Mode) -->
          <button
            *ngIf="currentRole() === 'ROLE_CUSTOMER'"
            type="button"
            class="cart-trigger-btn"
            (click)="openCart()"
            title="Open Shopping Cart"
          >
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            <span class="cart-label">Cart</span>
            <span class="cart-count-badge" *ngIf="cartCount() > 0">{{ cartCount() }}</span>
          </button>

          <!-- User Badge & Auth trigger -->
          <div class="user-pill" *ngIf="authService.currentUser() as user; else guestTpl">
            <div class="user-avatar" [class.admin-avatar]="user.role === 'ROLE_ADMIN'">
              {{ user.role === 'ROLE_ADMIN' ? 'AD' : 'CU' }}
            </div>
            <div class="user-info">
              <span class="user-name">{{ user.fullName }}</span>
              <span class="user-role-tag" [class.admin-tag]="user.role === 'ROLE_ADMIN'">
                {{ user.role === 'ROLE_ADMIN' ? 'Admin' : 'Customer' }}
              </span>
            </div>
            <button class="logout-btn" (click)="openAuthModal()" title="Switch User / Login">
              <svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                <polyline points="10 17 15 12 10 7"></polyline>
                <line x1="15" y1="12" x2="3" y2="12"></line>
              </svg>
            </button>
          </div>

          <ng-template #guestTpl>
            <button class="btn btn-secondary btn-sm" (click)="openAuthModal()">
              Sign In
            </button>
          </ng-template>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      background-color: var(--bg-surface-glass);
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
      gap: var(--space-md);
    }

    .nav-brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      user-select: none;
    }

    .brand-badge {
      background: linear-gradient(135deg, #2563eb, #06b6d4);
      color: #ffffff;
      font-size: 0.75rem;
      font-weight: 800;
      padding: 0.25rem 0.5rem;
      border-radius: var(--radius-sm);
      letter-spacing: 0.1em;
    }

    .brand-title {
      font-size: 1.15rem;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--text-main);
    }

    .brand-sub {
      color: var(--accent-cyan);
      margin-left: 2px;
    }

    .role-switcher {
      display: flex;
      background-color: var(--bg-surface-elevated);
      padding: 3px;
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-subtle);
      gap: 4px;
    }

    .role-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.4rem 0.9rem;
      font-size: 0.85rem;
      font-weight: 600;
      border: none;
      background: transparent;
      color: var(--text-muted);
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .role-btn:hover {
      color: var(--text-main);
    }

    .role-btn.active {
      background-color: var(--accent-primary);
      color: #ffffff;
      box-shadow: var(--shadow-sm);
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: var(--space-md);
    }

    .cart-trigger-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background-color: var(--bg-surface-elevated);
      border: 1px solid var(--border-subtle);
      color: var(--text-main);
      padding: 0.45rem 0.9rem;
      border-radius: var(--radius-md);
      cursor: pointer;
      font-size: 0.85rem;
      font-weight: 600;
      transition: all var(--transition-fast);
      position: relative;
    }

    .cart-trigger-btn:hover {
      border-color: var(--accent-cyan);
      background-color: #232d47;
    }

    .cart-count-badge {
      background-color: var(--accent-cyan);
      color: #0c0f17;
      font-size: 0.75rem;
      font-weight: 800;
      border-radius: var(--radius-full);
      padding: 0.1rem 0.45rem;
      min-width: 20px;
      text-align: center;
    }

    .user-pill {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      background-color: var(--bg-surface-elevated);
      border: 1px solid var(--border-subtle);
      padding: 0.3rem 0.6rem 0.3rem 0.35rem;
      border-radius: var(--radius-full);
    }

    .user-avatar {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background-color: #2563eb;
      color: #ffffff;
      font-size: 0.75rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .user-avatar.admin-avatar {
      background: linear-gradient(135deg, #f59e0b, #ef4444);
    }

    .user-info {
      display: flex;
      flex-direction: column;
      line-height: 1.1;
    }

    .user-name {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-main);
    }

    .user-role-tag {
      font-size: 0.65rem;
      font-weight: 700;
      color: var(--accent-cyan);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .user-role-tag.admin-tag {
      color: #fbbf24;
    }

    .logout-btn {
      background: transparent;
      border: none;
      color: var(--text-dim);
      cursor: pointer;
      display: flex;
      align-items: center;
      padding: 2px;
      border-radius: var(--radius-sm);
      transition: color var(--transition-fast);
    }

    .logout-btn:hover {
      color: var(--accent-rose);
    }

    .icon {
      width: 16px;
      height: 16px;
    }

    .icon-sm {
      width: 14px;
      height: 14px;
    }

    @media (max-width: 768px) {
      .brand-title, .cart-label, .user-info {
        display: none;
      }
      .role-btn {
        padding: 0.4rem 0.6rem;
        font-size: 0.75rem;
      }
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);
  cartService = inject(CartService);

  @Output() viewChange = new EventEmitter<'customer' | 'admin'>();
  @Output() openAuth = new EventEmitter<void>();

  currentRole = () => this.authService.currentUser()?.role || 'ROLE_CUSTOMER';
  cartCount = () => this.cartService.itemCount();

  switchRole(role: 'ROLE_ADMIN' | 'ROLE_CUSTOMER'): void {
    this.authService.quickSwitchRole(role).subscribe({
      next: () => {
        this.viewChange.emit(role === 'ROLE_ADMIN' ? 'admin' : 'customer');
      },
      error: () => {
        this.authService.setLocalFallback(role);
        this.viewChange.emit(role === 'ROLE_ADMIN' ? 'admin' : 'customer');
      }
    });
  }

  onNavigate(view: 'customer' | 'admin'): void {
    this.viewChange.emit(view);
  }

  openCart(): void {
    this.cartService.openCart();
  }

  openAuthModal(): void {
    this.openAuth.emit();
  }
}
