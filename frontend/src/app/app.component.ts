import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar/navbar.component';
import { CustomerCatalogComponent } from './components/customer-catalog/customer-catalog.component';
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
        <app-customer-catalog *ngIf="activeView === 'customer'"></app-customer-catalog>
        <app-admin-dashboard *ngIf="activeView === 'admin'"></app-admin-dashboard>
      </main>

      <!-- Global Slide-Over Shopping Cart Drawer -->
      <app-cart-drawer></app-cart-drawer>

      <!-- Global Authentication & Role Switcher Modal -->
      <app-auth-modal
        *ngIf="showAuthModal"
        (closeDialog)="showAuthModal = false"
      ></app-auth-modal>

      <!-- Global Footer -->
      <footer class="app-footer">
        <div class="container footer-inner">
          <div class="footer-left">
            <span class="footer-brand">APEX CARSHOP</span>
            <span class="footer-copy">&copy; 2026 Apex Motorsport Inc. All rights reserved.</span>
          </div>
          <div class="footer-right">
            <span class="footer-badge">Spring Boot 3 + Angular 22 + Java 25</span>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .app-layout {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background-color: var(--bg-app);
    }

    .main-content {
      flex: 1;
    }

    .app-footer {
      background-color: var(--bg-surface);
      border-top: 1px solid var(--border-subtle);
      padding: var(--space-lg) 0;
      margin-top: auto;
    }

    .footer-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-md);
    }

    .footer-left {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .footer-brand {
      font-weight: 800;
      font-size: 0.85rem;
      letter-spacing: 0.05em;
      color: var(--text-main);
    }

    .footer-copy {
      font-size: 0.8rem;
      color: var(--text-dim);
    }

    .footer-badge {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--accent-cyan);
      background-color: var(--bg-surface-elevated);
      padding: 0.25rem 0.6rem;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-subtle);
    }

    @media (max-width: 640px) {
      .footer-inner {
        flex-direction: column;
        text-align: center;
      }
    }
  `]
})
export class AppComponent {
  authService = inject(AuthService);

  activeView: 'customer' | 'admin' = 'customer';
  showAuthModal = false;

  onViewChange(view: 'customer' | 'admin'): void {
    this.activeView = view;
  }
}
