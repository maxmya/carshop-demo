import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { LoginRequest, RegisterRequest } from '../../core/models/user.model';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-backdrop" (click)="close()">
      <div class="modal-content auth-modal" (click)="$event.stopPropagation()">
        <button class="modal-close-btn" (click)="close()">✕</button>

        <div class="auth-header">
          <div class="brand-badge">APEX MOTORSPORT</div>
          <h2>{{ isRegister ? 'Create Account' : 'Account Access' }}</h2>
          <p class="auth-sub">
            {{ isRegister ? 'Register as customer to access car store' : 'Sign in to access Customer or Admin permissions' }}
          </p>
        </div>

        <!-- Quick Demo Switcher -->
        <div class="demo-card">
          <div class="demo-title">⚡ Quick 1-Click Role Switch</div>
          <div class="demo-buttons">
            <button type="button" class="btn btn-secondary btn-sm" (click)="quickLogin('ROLE_CUSTOMER')">
              <span class="role-dot customer"></span> Customer Demo
            </button>
            <button type="button" class="btn btn-secondary btn-sm" (click)="quickLogin('ROLE_ADMIN')">
              <span class="role-dot admin"></span> Admin Demo
            </button>
          </div>
        </div>

        <!-- Error feedback -->
        <div class="error-banner" *ngIf="errorMessage">
          {{ errorMessage }}
        </div>

        <!-- Success feedback -->
        <div class="success-banner" *ngIf="successMessage">
          {{ successMessage }}
        </div>

        <!-- Form -->
        <form (ngSubmit)="submit()" class="auth-form">
          <!-- Register Mode Fields -->
          <ng-container *ngIf="isRegister">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input type="text" class="form-input" [(ngModel)]="registerData.fullName" name="fullName" required placeholder="John Doe" />
            </div>

            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input type="email" class="form-input" [(ngModel)]="registerData.email" name="email" required placeholder="user@example.com" />
            </div>

            <div class="form-group">
              <label class="form-label">Username</label>
              <input type="text" class="form-input" [(ngModel)]="registerData.username" name="regUsername" required placeholder="Username" />
            </div>

            <div class="form-group">
              <label class="form-label">Password</label>
              <input type="password" class="form-input" [(ngModel)]="registerData.password" name="regPassword" required placeholder="••••••••" />
            </div>
          </ng-container>

          <!-- Login Mode Fields -->
          <ng-container *ngIf="!isRegister">
            <div class="form-group">
              <label class="form-label">Username</label>
              <input type="text" class="form-input" [(ngModel)]="loginData.username" name="loginUsername" required placeholder="Username (e.g. admin or customer)" />
            </div>

            <div class="form-group">
              <label class="form-label">Password</label>
              <input type="password" class="form-input" [(ngModel)]="loginData.password" name="loginPassword" required placeholder="••••••••" />
            </div>
          </ng-container>

          <button type="submit" class="btn btn-primary btn-lg submit-btn" [disabled]="loading">
            {{ loading ? 'Authenticating...' : (isRegister ? 'Create Account' : 'Sign In') }}
          </button>
        </form>

        <div class="toggle-mode">
          <button type="button" class="toggle-btn" (click)="toggleMode()">
            {{ isRegister ? 'Already have an account? Sign In' : "Don't have an account? Register" }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-modal {
      max-width: 440px;
      padding: var(--space-xl);
      position: relative;
    }

    .modal-close-btn {
      position: absolute;
      top: 1rem;
      right: 1rem;
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-size: 1.1rem;
      cursor: pointer;
      padding: 4px;
      border-radius: var(--radius-sm);
    }

    .modal-close-btn:hover {
      color: var(--text-main);
    }

    .auth-header {
      text-align: center;
      margin-bottom: var(--space-lg);
    }

    .brand-badge {
      display: inline-block;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.1em;
      color: var(--accent-cyan);
      margin-bottom: 0.4rem;
    }

    .auth-header h2 {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--text-main);
    }

    .auth-sub {
      color: var(--text-muted);
      font-size: 0.85rem;
      margin-top: 0.2rem;
    }

    .demo-card {
      background-color: var(--bg-surface-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 0.75rem;
      margin-bottom: var(--space-lg);
    }

    .demo-title {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-muted);
      margin-bottom: 0.5rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .demo-buttons {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
    }

    .role-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }

    .role-dot.customer {
      background-color: var(--accent-cyan);
    }

    .role-dot.admin {
      background-color: var(--accent-amber);
    }

    .error-banner {
      background-color: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: var(--accent-rose);
      padding: 0.6rem;
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      margin-bottom: var(--space-md);
    }

    .success-banner {
      background-color: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.3);
      color: var(--accent-emerald);
      padding: 0.6rem;
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      margin-bottom: var(--space-md);
    }

    .submit-btn {
      width: 100%;
      margin-top: 0.5rem;
    }

    .toggle-mode {
      text-align: center;
      margin-top: var(--space-lg);
      border-top: 1px solid var(--border-subtle);
      padding-top: var(--space-md);
    }

    .toggle-btn {
      background: transparent;
      border: none;
      color: var(--accent-cyan);
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
    }

    .toggle-btn:hover {
      text-decoration: underline;
    }
  `]
})
export class AuthModalComponent {
  @Output() closeDialog = new EventEmitter<void>();

  authService = inject(AuthService);

  isRegister = false;
  loading = false;
  errorMessage = '';
  successMessage = '';

  loginData: LoginRequest = {
    username: '',
    password: ''
  };

  registerData: RegisterRequest = {
    username: '',
    email: '',
    password: '',
    fullName: ''
  };

  close(): void {
    this.closeDialog.emit();
  }

  toggleMode(): void {
    this.isRegister = !this.isRegister;
    this.errorMessage = '';
    this.successMessage = '';
  }

  quickLogin(role: 'ROLE_ADMIN' | 'ROLE_CUSTOMER'): void {
    this.loading = true;
    this.errorMessage = '';
    this.authService.quickSwitchRole(role).subscribe({
      next: () => {
        this.loading = false;
        this.close();
      },
      error: () => {
        this.authService.setLocalFallback(role);
        this.loading = false;
        this.close();
      }
    });
  }

  submit(): void {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.isRegister) {
      this.authService.register(this.registerData).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = 'Account created successfully!';
          setTimeout(() => this.close(), 1000);
        },
        error: err => {
          this.loading = false;
          this.errorMessage = err.error?.message || 'Registration failed';
        }
      });
    } else {
      this.authService.login(this.loginData).subscribe({
        next: () => {
          this.loading = false;
          this.close();
        },
        error: err => {
          this.loading = false;
          this.errorMessage = err.error?.message || 'Invalid credentials';
        }
      });
    }
  }
}
