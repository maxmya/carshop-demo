import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VehicleService } from '../../core/services/vehicle.service';
import { AuthService } from '../../core/services/auth.service';
import { Vehicle, VehicleRequest } from '../../core/models/vehicle.model';

@Component({
  selector: 'app-customer-vehicles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="vehicles-page container">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h2 class="page-title">🚗 مرآب سياراتي</h2>
          <p class="page-subtitle">أضف سياراتك لمتابعة عداد الكيلومترات ومواعيد تغيير الزيت والصيانة الدورية.</p>
        </div>
        <button class="btn btn-primary" (click)="openAddModal()">
          <span>+</span> إضافة سيارة جديدة
        </button>
      </div>

      <!-- Unauthorized / Not logged in banner -->
      <div class="card auth-notice" *ngIf="!authService.isLoggedIn()">
        <h3>يرجى تسجيل الدخول</h3>
        <p>قم بتسجيل الدخول كعميل لتتمكن من إضافة سياراتك وتتبع جدول الصيانات والتنبيهات.</p>
      </div>

      <!-- Loading -->
      <div class="loading-state" *ngIf="loading">
        <p>جاري تحميل بيانات السيارات...</p>
      </div>

      <!-- Empty State -->
      <div class="card empty-state" *ngIf="!loading && authService.isLoggedIn() && vehicles.length === 0">
        <div class="empty-emoji">🏎️</div>
        <h3>لم تقم بإضافة أي سيارة بعد</h3>
        <p>أضف سيارتك الأولى الآن للبدء في تتبع الصيانة الدورية وتنبيهات الزيت.</p>
        <button class="btn btn-primary btn-sm" (click)="openAddModal()">إضافة سيارة الآن</button>
      </div>

      <!-- Vehicles Grid -->
      <div class="vehicles-grid" *ngIf="!loading && vehicles.length > 0">
        <div class="card vehicle-card" *ngFor="let v of vehicles">
          <div class="vehicle-card-header">
            <div class="make-badge">{{ v.make }}</div>
            <div class="year-badge">{{ v.modelYear }}</div>
          </div>

          <h3 class="vehicle-title">{{ v.make }} {{ v.model }}</h3>
          <div class="nickname-tag" *ngIf="v.nickname">{{ v.nickname }}</div>

          <div class="vehicle-details-box">
            <div class="detail-row">
              <span class="detail-label">العداد الحالي:</span>
              <span class="detail-value mileage-val">{{ v.currentMileage | number }} كم</span>
            </div>
            <div class="detail-row" *ngIf="v.plateNumber">
              <span class="detail-label">رقم اللوحة:</span>
              <span class="detail-value plate-val">{{ v.plateNumber }}</span>
            </div>
          </div>

          <div class="vehicle-card-actions">
            <button class="btn btn-secondary btn-sm" (click)="openEditModal(v)">تحديث العداد</button>
            <button class="btn btn-danger btn-sm" (click)="deleteVehicle(v.id)">حذف</button>
          </div>
        </div>
      </div>

      <!-- Modal: Add / Edit Vehicle -->
      <div class="modal-backdrop" *ngIf="showModal" (click)="showModal = false">
        <div class="modal-dialog" (click)="$event.stopPropagation()">
          <h3 class="modal-title">{{ editingVehicleId ? 'تعديل بيانات السيارة' : 'إضافة سيارة جديدة' }}</h3>

          <form (ngSubmit)="saveVehicle()">
            <div class="form-group">
              <label class="form-label">الشركة المصنعة (الماركة) *</label>
              <input type="text" class="form-control" [(ngModel)]="formMake" name="make" placeholder="مثال: Toyota أو Hyundai أو Kia" required />
            </div>

            <div class="form-group">
              <label class="form-label">الموديل (الطراز) *</label>
              <input type="text" class="form-control" [(ngModel)]="formModel" name="model" placeholder="مثال: Corolla أو Elantra أو Cerato" required />
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">سنة الصنع *</label>
                <input type="number" class="form-control" [(ngModel)]="formYear" name="year" min="1970" max="2030" required />
              </div>
              <div class="form-group half">
                <label class="form-label">قراءة العداد الحالية (كم) *</label>
                <input type="number" class="form-control" [(ngModel)]="formMileage" name="mileage" min="0" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">رقم اللوحة المعدنية (اختياري)</label>
                <input type="text" class="form-control" [(ngModel)]="formPlate" name="plate" placeholder="مثال: 123-أ ب ج" />
              </div>
              <div class="form-group half">
                <label class="form-label">اسم تعريفي للسيارة (اختياري)</label>
                <input type="text" class="form-control" [(ngModel)]="formNickname" name="nickname" placeholder="مثال: سيارة العمل" />
              </div>
            </div>

            <div class="modal-error" *ngIf="modalError">{{ modalError }}</div>

            <div class="modal-buttons">
              <button type="button" class="btn btn-secondary" (click)="showModal = false">إلغاء</button>
              <button type="submit" class="btn btn-primary">{{ editingVehicleId ? 'حفظ التعديلات' : 'إضافة السيارة' }}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .vehicles-page {
      padding-top: 2rem;
      padding-bottom: 3rem;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .page-title {
      font-size: 1.8rem;
      font-weight: 900;
      color: #fff;
    }

    .page-subtitle {
      color: var(--text-secondary);
      font-size: 0.95rem;
      margin-top: 0.25rem;
    }

    .auth-notice {
      text-align: center;
      padding: 2.5rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem 1rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }

    .empty-emoji {
      font-size: 3rem;
    }

    .vehicles-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .vehicle-card {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      border: 1px solid var(--border-strong);
    }

    .vehicle-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .make-badge {
      background: var(--accent-gold-subtle);
      color: var(--accent-gold);
      border: 1px solid rgba(245, 158, 11, 0.3);
      padding: 0.2rem 0.6rem;
      border-radius: var(--radius-sm);
      font-size: 0.75rem;
      font-weight: 800;
    }

    .year-badge {
      color: var(--text-muted);
      font-weight: 700;
      font-size: 0.85rem;
    }

    .vehicle-title {
      font-size: 1.3rem;
      font-weight: 800;
      color: var(--color-text);
    }

    .nickname-tag {
      font-size: 0.8rem;
      color: var(--color-secondary);
    }

    .vehicle-details-box {
      background: var(--color-surface-hover);
      padding: 0.75rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--color-border);
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
    }

    .detail-label {
      color: var(--color-text-secondary);
    }

    .mileage-val {
      color: var(--color-primary);
      font-weight: 800;
      font-family: var(--font-mono);
    }

    .plate-val {
      font-weight: 700;
      color: var(--color-text);
    }

    .vehicle-card-actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 0.5rem;
    }

    .modal-dialog {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 2rem;
      width: 100%;
      max-width: 520px;
      box-sizing: border-box;
      box-shadow: var(--shadow-modal);
    }

    .modal-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--color-text);
      margin-bottom: 1.25rem;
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
export class CustomerVehiclesComponent implements OnInit {
  vehicleService = inject(VehicleService);
  authService = inject(AuthService);
  cdr = inject(ChangeDetectorRef);

  vehicles: Vehicle[] = [];
  loading = false;

  showModal = false;
  editingVehicleId: number | null = null;

  formMake = '';
  formModel = '';
  formYear = 2022;
  formMileage = 50000;
  formPlate = '';
  formNickname = '';
  modalError = '';

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.loadVehicles();
    }
  }

  loadVehicles(): void {
    this.loading = true;
    this.vehicleService.getMyVehicles().subscribe({
      next: res => {
        this.loading = false;
        if (res.data) {
          this.vehicles = res.data;
          this.cdr.markForCheck();
        }
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  openAddModal(): void {
    this.editingVehicleId = null;
    this.formMake = '';
    this.formModel = '';
    this.formYear = 2022;
    this.formMileage = 50000;
    this.formPlate = '';
    this.formNickname = '';
    this.modalError = '';
    this.showModal = true;
  }

  openEditModal(v: Vehicle): void {
    this.editingVehicleId = v.id;
    this.formMake = v.make;
    this.formModel = v.model;
    this.formYear = v.modelYear;
    this.formMileage = v.currentMileage;
    this.formPlate = v.plateNumber || '';
    this.formNickname = v.nickname || '';
    this.modalError = '';
    this.showModal = true;
  }

  saveVehicle(): void {
    if (!this.formMake.trim() || !this.formModel.trim()) {
      this.modalError = 'يرجى إدخال الماركة والموديل';
      return;
    }

    const req: VehicleRequest = {
      make: this.formMake.trim(),
      model: this.formModel.trim(),
      modelYear: this.formYear,
      currentMileage: this.formMileage,
      plateNumber: this.formPlate.trim() || undefined,
      nickname: this.formNickname.trim() || undefined
    };

    if (this.editingVehicleId) {
      this.vehicleService.updateVehicle(this.editingVehicleId, req).subscribe({
        next: () => {
          this.showModal = false;
          this.loadVehicles();
        },
        error: err => {
          this.modalError = err.error?.message || 'تعذر تعديل بيانات السيارة';
        }
      });
    } else {
      this.vehicleService.createVehicle(req).subscribe({
        next: () => {
          this.showModal = false;
          this.loadVehicles();
        },
        error: err => {
          this.modalError = err.error?.message || 'تعذر تسجيل السيارة';
        }
      });
    }
  }

  deleteVehicle(id: number): void {
    if (confirm('هل أنت متأكد من حذف هذه السيارة من حسابك؟')) {
      this.vehicleService.deleteVehicle(id).subscribe({
        next: () => this.loadVehicles()
      });
    }
  }
}
