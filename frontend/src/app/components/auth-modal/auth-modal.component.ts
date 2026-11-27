import { Component, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, LoginRequest, RegisterRequest } from '../../core/services/auth.service';
import { VendorRegisterRequest } from '../../core/models/vendor.model';

type AuthMode = 'login' | 'register' | 'vendor';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-backdrop" (click)="close()">
      <div class="modal-content auth-modal" (click)="$event.stopPropagation()">
        <button class="modal-close-btn" (click)="close()">✕</button>

        <div class="auth-header">
          <div class="brand-badge">مركز وقطع غيار السيارات</div>
          <h2>{{ getModalTitle() }}</h2>
          <p class="auth-sub">{{ getModalSubtitle() }}</p>
        </div>

        <!-- Mode selector tabs -->
        <div class="auth-tabs" *ngIf="hasAdmin !== false">
          <button
            type="button"
            class="auth-tab"
            [class.active]="authMode === 'login'"
            (click)="setMode('login')"
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            class="auth-tab"
            [class.active]="authMode === 'register'"
            (click)="setMode('register')"
          >
            حساب عميل جديد
          </button>
          <button
            type="button"
            class="auth-tab"
            [class.active]="authMode === 'vendor'"
            (click)="setMode('vendor')"
            title="Sell on Carshop"
          >
            تسجيل كتاجر
          </button>
        </div>

        <!-- Bootstrap Admin Notification -->
        <div class="bootstrap-banner" *ngIf="hasAdmin === false">
          <strong>إعداد مسؤول النظام لأول مرة:</strong>
          لا يوجد حساب مسؤول مسجل حالياً. يرجى إنشاء حساب المسؤول الرئيسي للنظام.
        </div>

        <!-- Error feedback -->
        <div class="error-banner" *ngIf="errorMessage">
          {{ errorMessage }}
        </div>

        <!-- Success feedback -->
        <div class="success-banner" *ngIf="successMessage">
          {{ successMessage }}
        </div>

        <!-- Vendor pending-approval notice -->
        <div class="pending-banner" *ngIf="vendorRegistered">
          <strong>تم استلام طلب فتح متجرك "{{ vendorStore.storeNameAr || vendorStore.storeName }}" بنجاح!</strong>
          <p>حسابك كتاجر قيد المراجعة حالياً من إدارة المتجر. ستتمكن من إضافة منتجاتك وعرضها للبيع فور الموافقة على المتجر.</p>
          <button type="button" class="btn btn-primary submit-btn" (click)="close()">حسناً</button>
        </div>

        <!-- Forms -->
        <form (ngSubmit)="submit()" class="auth-form" *ngIf="!vendorRegistered">
          <!-- Vendor Store Fields -->
          <ng-container *ngIf="authMode === 'vendor' && hasAdmin !== false">
            <div class="section-title">بيانات المتجر</div>

            <div class="form-group">
              <label class="form-label">اسم المتجر (بالإنجليزية) *</label>
              <input type="text" class="form-control" [(ngModel)]="vendorStore.storeName" name="storeName" required placeholder="Store name" dir="ltr" />
            </div>

            <div class="form-group">
              <label class="form-label">اسم المتجر بالعربية</label>
              <input type="text" class="form-control" [(ngModel)]="vendorStore.storeNameAr" name="storeNameAr" placeholder="مثال: قطع غيار النور" />
            </div>

            <div class="form-group">
              <label class="form-label">نبذة عن المتجر</label>
              <textarea class="form-control" rows="3" [(ngModel)]="vendorStore.description" name="storeDescription" placeholder="ما الذي يبيعه متجرك؟ العلامات التجارية، التخصص، المنطقة..."></textarea>
            </div>

            <div class="section-title">بيانات صاحب المتجر</div>
          </ng-container>

          <!-- Register Form -->
          <ng-container *ngIf="authMode === 'register' || authMode === 'vendor' || hasAdmin === false">
            <div class="form-group">
              <label class="form-label">الاسم بالكامل *</label>
              <input type="text" class="form-control" [(ngModel)]="registerData.fullName" name="fullName" required placeholder="مثال: أحمد محمد علي" />
            </div>

            <div class="form-group">
              <label class="form-label">رقم الموبايل المصري *</label>
              <input type="tel" class="form-control" [(ngModel)]="registerData.phone" name="phone" required placeholder="01012345678" dir="ltr" />
            </div>

            <div class="form-group">
              <label class="form-label">البريد الإلكتروني *</label>
              <input type="email" class="form-control" [(ngModel)]="registerData.email" name="email" required placeholder="name@example.com" dir="ltr" />
            </div>

            <div class="form-group">
              <label class="form-label">اسم المستخدم *</label>
              <input type="text" class="form-control" [(ngModel)]="registerData.username" name="regUsername" required placeholder="Username" dir="ltr" />
            </div>

            <div class="form-group">
              <label class="form-label">كلمة المرور *</label>
              <input type="password" class="form-control" [(ngModel)]="registerData.password" name="regPassword" required placeholder="••••••••" dir="ltr" />
            </div>
          </ng-container>

          <!-- Login Form -->
          <ng-container *ngIf="authMode === 'login' && hasAdmin !== false">
            <div class="form-group">
              <label class="form-label">اسم المستخدم أو البريد الإلكتروني *</label>
              <input type="text" class="form-control" [(ngModel)]="loginData.username" name="loginUsername" required placeholder="اسم المستخدم" dir="ltr" />
            </div>

            <div class="form-group">
              <label class="form-label">كلمة المرور *</label>
              <input type="password" class="form-control" [(ngModel)]="loginData.password" name="loginPassword" required placeholder="••••••••" dir="ltr" />
            </div>
          </ng-container>

          <button type="submit" class="btn btn-primary btn-lg submit-btn" [disabled]="loading">
            {{ loading ? 'جاري التحقق...' : getSubmitButtonText() }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .auth-modal {
      max-width: 440px;
      padding: 2rem;
      position: relative;
      background-color: var(--color-surface);
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-modal);
    }

    .modal-close-btn {
      position: absolute;
      top: 1rem;
      left: 1rem;
      background: transparent;
      border: none;
      color: var(--color-text-muted);
      font-size: 1.1rem;
      cursor: pointer;
      padding: 4px;
    }

    .modal-close-btn:hover {
      color: var(--color-text);
    }

    .auth-header {
      text-align: center;
      margin-bottom: 1.5rem;
    }

    .brand-badge {
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 900;
      color: var(--color-primary);
      margin-bottom: 0.4rem;
    }

    .auth-header h2 {
      font-size: 1.4rem;
      font-weight: 900;
      color: var(--color-text);
    }

    .auth-sub {
      color: var(--color-text-secondary);
      font-size: 0.85rem;
      margin-top: 0.25rem;
    }

    .auth-tabs {
      display: flex;
      gap: 0.5rem;
      background: var(--color-surface-hover);
      padding: 3px;
      border-radius: var(--radius-md);
      margin-bottom: 1.25rem;
      border: 1px solid var(--color-border);
    }

    .auth-tab {
      flex: 1;
      background: transparent;
      border: none;
      color: var(--color-text-secondary);
      padding: 0.5rem;
      border-radius: var(--radius-sm);
      font-size: 0.85rem;
      font-weight: 700;
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .auth-tab.active {
      background: var(--color-primary);
      color: #ffffff;
    }

    .bootstrap-banner {
      background: var(--color-primary-subtle);
      border: 1px solid var(--color-border);
      color: var(--color-primary);
      padding: 0.75rem;
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      margin-bottom: 1rem;
      line-height: 1.5;
    }

    .error-banner {
      background: var(--color-error-bg);
      border: 1px solid var(--color-error-border);
      color: var(--color-error);
      padding: 0.6rem 0.8rem;
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      margin-bottom: 1rem;
      font-weight: 700;
    }

    .success-banner {
      background: var(--color-success-bg);
      border: 1px solid var(--color-success-border);
      color: var(--color-success);
      padding: 0.6rem 0.8rem;
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      margin-bottom: 1rem;
      font-weight: 700;
    }

    .pending-banner {
      background: var(--color-primary-subtle);
      border: 1px solid var(--color-border);
      color: var(--color-text);
      padding: 1rem;
      border-radius: var(--radius-md);
      font-size: 0.9rem;
      line-height: 1.6;
    }

    .pending-banner strong {
      color: var(--color-primary);
      display: block;
      margin-bottom: 0.4rem;
    }

    .section-title {
      font-size: 0.85rem;
      font-weight: 900;
      color: var(--color-primary);
      margin: 0.5rem 0 0.75rem;
      padding-bottom: 0.35rem;
      border-bottom: 1px solid var(--color-border);
    }

    .submit-btn {
      width: 100%;
      margin-top: 1rem;
    }
  `]
})
export class AuthModalComponent implements OnInit {
  @Output() closeDialog = new EventEmitter<void>();
  @Output() loginSuccess = new EventEmitter<void>();

  authService = inject(AuthService);

  authMode: AuthMode = 'login';
  hasAdmin: boolean | null = null;
  loading = false;
  errorMessage = '';
  successMessage = '';
  vendorRegistered = false;

  loginData: LoginRequest = {
    username: '',
    password: ''
  };

  registerData: RegisterRequest = {
    username: '',
    email: '',
    password: '',
    fullName: '',
    phone: ''
  };

  vendorStore: Pick<VendorRegisterRequest, 'storeName' | 'storeNameAr' | 'description'> = {
    storeName: '',
    storeNameAr: '',
    description: ''
  };

  ngOnInit(): void {
    this.authService.checkHasAdmin().subscribe({
      next: res => {
        if (res.data) {
          this.hasAdmin = res.data.hasAdmin;
        }
      },
      error: () => {
        this.hasAdmin = true;
      }
    });
  }

  setMode(mode: AuthMode): void {
    this.authMode = mode;
    this.errorMessage = '';
    this.successMessage = '';
  }

  close(): void {
    this.closeDialog.emit();
  }

  getModalTitle(): string {
    if (this.hasAdmin === false) return 'إعداد مدير النظام الرئيسي';
    if (this.authMode === 'vendor') return 'بيع على Carshop - تسجيل كتاجر';
    return this.authMode === 'register' ? 'إنشاء حساب عميل جديد' : 'تسجيل الدخول للمتجر';
  }

  getModalSubtitle(): string {
    if (this.hasAdmin === false) return 'أنشئ حساب المدير لتفعيل لوحة التحكم والإدارة';
    if (this.authMode === 'vendor') return 'افتح متجرك واعرض قطع الغيار والمنتجات للبيع على المنصة بعد موافقة الإدارة';
    return this.authMode === 'register' ? 'سجل بياناتك لإتمام الشراء وحفظ سياراتك وصياناتك' : 'أدخل بيانات حسابك للمتابعة';
  }

  getSubmitButtonText(): string {
    if (this.hasAdmin === false) return 'إنشاء حساب المدير وتفعيل النظام';
    if (this.authMode === 'vendor') return 'إرسال طلب فتح المتجر';
    return this.authMode === 'register' ? 'إنشاء الحساب الآن' : 'دخول';
  }

  submit(): void {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.hasAdmin === false) {
      this.authService.bootstrapAdmin(this.registerData).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = 'تم إنشاء حساب المدير بنجاح!';
          this.hasAdmin = true;
          setTimeout(() => this.close(), 1000);
        },
        error: err => {
          this.loading = false;
          this.errorMessage = err.error?.message || 'تعذر إنشاء حساب المدير';
        }
      });
      return;
    }

    if (this.authMode === 'vendor') {
      const request: VendorRegisterRequest = {
        ...this.registerData,
        storeName: this.vendorStore.storeName.trim(),
        storeNameAr: this.vendorStore.storeNameAr?.trim() || undefined,
        description: this.vendorStore.description?.trim() || undefined
      };
      this.authService.registerVendor(request).subscribe({
        next: () => {
          this.loading = false;
          this.vendorRegistered = true;
        },
        error: err => {
          this.loading = false;
          this.errorMessage = err.error?.message || 'تعذر تسجيل المتجر، يرجى مراجعة البيانات المدخلة';
        }
      });
      return;
    }

    if (this.authMode === 'register') {
      this.authService.register(this.registerData).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = 'تم تسجيل حسابك بنجاح!';
          setTimeout(() => this.close(), 1000);
        },
        error: err => {
          this.loading = false;
          this.errorMessage = err.error?.message || 'تعذر التسجيل، يرجى مراجعة البيانات المدخلة';
        }
      });
    } else {
      this.authService.login(this.loginData).subscribe({
        next: () => {
          this.loading = false;
          this.loginSuccess.emit();
          this.close();
        },
        error: err => {
          this.loading = false;
          this.errorMessage = err.error?.message || 'اسم المستخدم أو كلمة المرور غير صحيحة';
        }
      });
    }
  }
}
