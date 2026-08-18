import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaintenanceService } from '../../core/services/maintenance.service';
import { VehicleService } from '../../core/services/vehicle.service';
import { AuthService } from '../../core/services/auth.service';
import { Vehicle } from '../../core/models/vehicle.model';
import {
  MaintenanceRecord,
  MaintenanceRecordRequest,
  MaintenanceServiceType,
  OilChangeRecord,
  OilChangeRecordRequest,
  ReminderNotification
} from '../../core/models/maintenance.model';

@Component({
  selector: 'app-customer-maintenance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="maintenance-page container">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h2 class="page-title">🔧 جدول الصيانة وتغيير الزيوت</h2>
          <p class="page-subtitle">سجل مواعيد تغيير زيت المحرك والصيانات الدورية لسياراتك وتلقّ تنبيهات عند اقتراب موعد الصيانة القادمة.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" (click)="openOilChangeModal()" [disabled]="vehicles.length === 0">
            <span>+</span> تسجيل تغيير زيت
          </button>
          <button class="btn btn-secondary" (click)="openMaintenanceModal()" [disabled]="vehicles.length === 0">
            <span>+</span> تسجيل صيانة دورية
          </button>
        </div>
      </div>

      <!-- Auth notice -->
      <div class="card auth-notice" *ngIf="!authService.isLoggedIn()">
        <h3>يرجى تسجيل الدخول</h3>
        <p>قم بتسجيل الدخول كعميل لتتمكن من تسجيل ومتابعة سجلات الصيانة والتنبيهات لسياراتك.</p>
      </div>

      <!-- No Vehicles warning -->
      <div class="card warning-card" *ngIf="authService.isLoggedIn() && vehicles.length === 0">
        <div class="warn-icon">⚠️</div>
        <div>
          <h4>لم تقم بإضافة سيارات بعد!</h4>
          <p>لتسجيل تغيير زيت أو صيانة دورية، يرجى إضافة سيارتك في تبويب "سياراتي" أولاً.</p>
        </div>
      </div>

      <!-- Active Reminders Section -->
      <div class="reminders-section" *ngIf="reminders.length > 0">
        <div class="section-title-row">
          <h3 class="section-title">🔔 تنبيهات الصيانة المستحقة</h3>
          <span class="badge badge-gold">{{ reminders.length }} تنبيه نشط</span>
        </div>
        <div class="reminders-grid">
          <div class="card reminder-card" *ngFor="let rem of reminders">
            <div class="rem-header">
              <span class="badge badge-gold">
                {{ rem.targetType === 'OIL_CHANGE' ? 'تغيير زيت المحرك' : 'صيانة دورية' }}
              </span>
              <span class="rem-date" *ngIf="rem.dueDate">مستحق بتاريخ: {{ rem.dueDate }}</span>
            </div>
            <div class="rem-body">
              <p>تنبيه لسيارتك: اقترب موعد إجراء الفحص أو استبدال الزيت.</p>
              <div class="rem-target-km" *ngIf="rem.dueMileage">
                عند عداد: <strong>{{ rem.dueMileage | number }} كم</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabs for History -->
      <div class="history-tabs">
        <button
          type="button"
          class="cat-tab"
          [class.active]="activeTab === 'oil'"
          (click)="activeTab = 'oil'"
        >
          سجلات تغيير الزيت ({{ oilChanges.length }})
        </button>
        <button
          type="button"
          class="cat-tab"
          [class.active]="activeTab === 'maintenance'"
          (click)="activeTab = 'maintenance'"
        >
          سجلات الصيانات الدورية ({{ maintenanceRecords.length }})
        </button>
      </div>

      <!-- Oil Changes Table/Cards -->
      <div class="records-container" *ngIf="activeTab === 'oil'">
        <div class="empty-state card" *ngIf="oilChanges.length === 0">
          <div class="empty-emoji">🛢️</div>
          <h3>لا توجد سجلات لتغيير الزيت</h3>
          <p>اضغط على "تسجيل تغيير زيت" لحفظ نوع الزيت واللزوجة وميعاد التغيير القادم.</p>
        </div>

        <div class="records-grid" *ngIf="oilChanges.length > 0">
          <div class="card record-card" *ngFor="let rec of oilChanges">
            <div class="record-header">
              <span class="oil-badge">{{ rec.oilBrand }} {{ rec.oilViscosity }}</span>
              <span class="record-date">{{ rec.changeDate }}</span>
            </div>

            <div class="record-stats">
              <div class="stat-col">
                <span class="stat-lbl">العداد عند التغيير:</span>
                <span class="stat-val">{{ rec.mileageAtChange | number }} كم</span>
              </div>
              <div class="stat-col highlight-col">
                <span class="stat-lbl">الموعد القادم الموصى به:</span>
                <span class="stat-val target-val">{{ rec.nextMileage | number }} كم</span>
                <span class="stat-sub" *ngIf="rec.nextDate">أو تاريخ: {{ rec.nextDate }}</span>
              </div>
            </div>

            <div class="filter-replaced-tag" *ngIf="rec.oilFilterReplaced">
              ✓ تم تغيير فلتر الزيت
            </div>

            <p class="record-notes" *ngIf="rec.notes">{{ rec.notes }}</p>
          </div>
        </div>
      </div>

      <!-- Maintenance Records Container -->
      <div class="records-container" *ngIf="activeTab === 'maintenance'">
        <div class="empty-state card" *ngIf="maintenanceRecords.length === 0">
          <div class="empty-emoji">🛠️</div>
          <h3>لا توجد سجلات صيانة دورية</h3>
          <p>سجل تغيير فلاتر الهواء، فحص الفرامل، أو السيور لمتابعة فتراتها الدورية.</p>
        </div>

        <div class="records-grid" *ngIf="maintenanceRecords.length > 0">
          <div class="card record-card" *ngFor="let rec of maintenanceRecords">
            <div class="record-header">
              <span class="service-badge">{{ rec.serviceTypeNameAr || rec.serviceTypeName }}</span>
              <span class="record-date">{{ rec.lastDate }}</span>
            </div>

            <div class="record-stats">
              <div class="stat-col">
                <span class="stat-lbl">العداد عند الفحص:</span>
                <span class="stat-val">{{ rec.lastMileage | number }} كم</span>
              </div>
              <div class="stat-col highlight-col" *ngIf="rec.nextMileage || rec.nextDate">
                <span class="stat-lbl">الميعاد القادم:</span>
                <span class="stat-val target-val" *ngIf="rec.nextMileage">{{ rec.nextMileage | number }} كم</span>
                <span class="stat-sub" *ngIf="rec.nextDate">أو قبل: {{ rec.nextDate }}</span>
              </div>
            </div>

            <p class="record-notes" *ngIf="rec.notes">{{ rec.notes }}</p>
          </div>
        </div>
      </div>

      <!-- Modal: Log Oil Change -->
      <div class="modal-backdrop" *ngIf="showOilModal" (click)="showOilModal = false">
        <div class="modal-dialog" (click)="$event.stopPropagation()">
          <h3 class="modal-title">تسجيل تغيير زيت محرك جديد</h3>

          <form (ngSubmit)="saveOilChange()">
            <div class="form-group">
              <label class="form-label">اختر السيارة *</label>
              <select class="form-control" [(ngModel)]="oilVehicleId" name="oilVehicleId" required>
                <option *ngFor="let v of vehicles" [value]="v.id">
                  {{ v.make }} {{ v.model }} ({{ v.modelYear }}) - العداد: {{ v.currentMileage | number }} كم
                </option>
              </select>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">ماركة الزيت *</label>
                <input type="text" class="form-control" [(ngModel)]="oilBrand" name="oilBrand" placeholder="مثال: Mobil 1 أو Motul أو Shell" required />
              </div>
              <div class="form-group half">
                <label class="form-label">درجة اللزوجة (Viscosity) *</label>
                <select class="form-control" [(ngModel)]="oilViscosity" name="oilViscosity" required>
                  <option value="0W-20">0W-20 (تخليقي بالكامل)</option>
                  <option value="5W-30">5W-30 (تخليقي بالكامل)</option>
                  <option value="5W-40">5W-40 (تخليقي بالكامل)</option>
                  <option value="10W-40">10W-40 (نصف تخليقي)</option>
                  <option value="15W-40">15W-40 (معدني)</option>
                  <option value="20W-50">20W-50 (معدني)</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">تاريخ التغيير *</label>
                <input type="date" class="form-control" [(ngModel)]="oilChangeDate" name="oilChangeDate" required />
              </div>
              <div class="form-group half">
                <label class="form-label">قراءة العداد الحالية (كم) *</label>
                <input type="number" class="form-control" [(ngModel)]="oilMileage" name="oilMileage" min="0" required />
              </div>
            </div>

            <div class="form-group checkbox-group">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="oilFilterReplaced" name="oilFilterReplaced" />
                <span>تم تغيير فلتر الزيت أيضاً</span>
              </label>
            </div>

            <div class="form-group">
              <label class="form-label">ملاحظات إضافية (اختياري)</label>
              <input type="text" class="form-control" [(ngModel)]="oilNotes" name="oilNotes" placeholder="مثال: تم التغيير ومطابقة اللزوجة" />
            </div>

            <div class="modal-error" *ngIf="formError">{{ formError }}</div>

            <div class="modal-buttons">
              <button type="button" class="btn btn-secondary" (click)="showOilModal = false">إلغاء</button>
              <button type="submit" class="btn btn-primary">حفظ السجل وحساب الموعد القادم</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Modal: Log Maintenance Record -->
      <div class="modal-backdrop" *ngIf="showMaintModal" (click)="showMaintModal = false">
        <div class="modal-dialog" (click)="$event.stopPropagation()">
          <h3 class="modal-title">تسجيل صيانة دورية</h3>

          <form (ngSubmit)="saveMaintenanceRecord()">
            <div class="form-group">
              <label class="form-label">اختر السيارة *</label>
              <select class="form-control" [(ngModel)]="maintVehicleId" name="maintVehicleId" required>
                <option *ngFor="let v of vehicles" [value]="v.id">
                  {{ v.make }} {{ v.model }} ({{ v.modelYear }})
                </option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">نوع خدمة الصيانة *</label>
              <select class="form-control" [(ngModel)]="maintServiceTypeId" name="maintServiceTypeId" required>
                <option *ngFor="let st of serviceTypes" [value]="st.id">
                  {{ st.nameAr || st.name }} (كل {{ st.defaultIntervalMileage | number }} كم أو {{ st.defaultIntervalDays }} يوم)
                </option>
              </select>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">تاريخ الفحص / الصيانة *</label>
                <input type="date" class="form-control" [(ngModel)]="maintDate" name="maintDate" required />
              </div>
              <div class="form-group half">
                <label class="form-label">قراءة العداد الحالية (كم) *</label>
                <input type="number" class="form-control" [(ngModel)]="maintMileage" name="maintMileage" min="0" required />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">ملاحظات (اختياري)</label>
              <input type="text" class="form-control" [(ngModel)]="maintNotes" name="maintNotes" placeholder="ملاحظات حالة القطعة أو الصيانة" />
            </div>

            <div class="modal-error" *ngIf="formError">{{ formError }}</div>

            <div class="modal-buttons">
              <button type="button" class="btn btn-secondary" (click)="showMaintModal = false">إلغاء</button>
              <button type="submit" class="btn btn-primary">حفظ سجل الصيانة</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .maintenance-page {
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

    .header-actions {
      display: flex;
      gap: 0.75rem;
    }

    .auth-notice, .warning-card {
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      border: 1px solid var(--accent-gold);
    }

    .warn-icon {
      font-size: 2rem;
    }

    .reminders-section {
      margin-bottom: 2rem;
    }

    .section-title-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .section-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: #fff;
    }

    .reminders-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1rem;
    }

    .reminder-card {
      background: var(--accent-gold-subtle);
      border-color: rgba(245, 158, 11, 0.4);
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .rem-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.8rem;
    }

    .rem-date {
      color: var(--accent-gold);
      font-weight: 700;
    }

    .rem-body p {
      color: var(--text-primary);
      font-size: 0.85rem;
      line-height: 1.4;
    }

    .rem-target-km {
      font-size: 0.85rem;
      color: var(--accent-gold);
      margin-top: 0.25rem;
    }

    .history-tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
      border-bottom: 1px solid var(--border-subtle);
      padding-bottom: 0.5rem;
    }

    .cat-tab {
      background-color: var(--bg-secondary);
      border: 1px solid var(--border-subtle);
      color: var(--text-secondary);
      padding: 0.5rem 1.25rem;
      border-radius: var(--radius-md);
      font-size: 0.9rem;
      font-weight: 700;
      cursor: pointer;
    }

    .cat-tab.active {
      background-color: var(--color-primary);
      color: #ffffff;
      border-color: var(--color-primary);
    }

    .empty-state {
      text-align: center;
      padding: 3rem 1.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }

    .empty-emoji {
      font-size: 3rem;
    }

    .records-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.5rem;
    }

    .record-card {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .record-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .oil-badge, .service-badge {
      background: var(--color-primary-subtle);
      color: var(--color-primary);
      border: 1px solid rgba(30, 64, 175, 0.2);
      padding: 0.2rem 0.6rem;
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      font-weight: 800;
    }

    .service-badge {
      background: var(--color-secondary-subtle);
      color: var(--color-secondary);
      border-color: rgba(15, 118, 110, 0.2);
    }

    .record-date {
      color: var(--color-text-muted);
      font-size: 0.85rem;
    }

    .record-stats {
      background: var(--color-surface-hover);
      padding: 0.75rem;
      border-radius: var(--radius-md);
      display: flex;
      justify-content: space-between;
      gap: 0.5rem;
    }

    .stat-col {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
    }

    .stat-lbl {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    .stat-val {
      font-size: 0.95rem;
      font-weight: 800;
      color: var(--color-text);
    }

    .target-val {
      color: var(--color-primary);
    }

    .stat-sub {
      font-size: 0.7rem;
      color: var(--color-text-secondary);
    }

    .filter-replaced-tag {
      font-size: 0.8rem;
      color: var(--color-success);
      font-weight: 700;
    }

    .record-notes {
      font-size: 0.85rem;
      color: var(--color-text-secondary);
      line-height: 1.4;
    }

    .form-row {
      display: flex;
      gap: 1rem;
    }

    .half {
      flex: 1;
    }

    .checkbox-group {
      margin-top: 0.5rem;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      font-weight: 700;
      color: var(--color-text);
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
export class CustomerMaintenanceComponent implements OnInit {
  maintenanceService = inject(MaintenanceService);
  vehicleService = inject(VehicleService);
  authService = inject(AuthService);
  cdr = inject(ChangeDetectorRef);

  vehicles: Vehicle[] = [];
  serviceTypes: MaintenanceServiceType[] = [];
  oilChanges: OilChangeRecord[] = [];
  maintenanceRecords: MaintenanceRecord[] = [];
  reminders: ReminderNotification[] = [];

  activeTab: 'oil' | 'maintenance' = 'oil';

  showOilModal = false;
  showMaintModal = false;
  formError = '';

  // Oil form
  oilVehicleId: number | null = null;
  oilBrand = '';
  oilViscosity = '5W-30';
  oilChangeDate = new Date().toISOString().split('T')[0];
  oilMileage = 50000;
  oilFilterReplaced = true;
  oilNotes = '';

  // Maintenance form
  maintVehicleId: number | null = null;
  maintServiceTypeId: number | null = null;
  maintDate = new Date().toISOString().split('T')[0];
  maintMileage = 50000;
  maintNotes = '';

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.loadAll();
    }
  }

  loadAll(): void {
    this.vehicleService.getMyVehicles().subscribe({
      next: res => {
        if (res.data) {
          this.vehicles = res.data;
          if (this.vehicles.length > 0) {
            this.oilVehicleId = this.vehicles[0].id;
            this.oilMileage = this.vehicles[0].currentMileage;
            this.maintVehicleId = this.vehicles[0].id;
            this.maintMileage = this.vehicles[0].currentMileage;
          }
          this.cdr.markForCheck();
        }
      }
    });

    this.maintenanceService.getActiveServiceTypes().subscribe({
      next: res => {
        if (res.data) {
          this.serviceTypes = res.data;
          if (this.serviceTypes.length > 0) {
            this.maintServiceTypeId = this.serviceTypes[0].id;
          }
          this.cdr.markForCheck();
        }
      }
    });

    this.maintenanceService.getMyOilChanges().subscribe({
      next: res => {
        if (res.data) {
          this.oilChanges = res.data;
          this.cdr.markForCheck();
        }
      }
    });

    this.maintenanceService.getMyMaintenanceRecords().subscribe({
      next: res => {
        if (res.data) {
          this.maintenanceRecords = res.data;
          this.cdr.markForCheck();
        }
      }
    });

    this.maintenanceService.getMyReminders().subscribe({
      next: res => {
        if (res.data) {
          this.reminders = res.data;
          this.cdr.markForCheck();
        }
      }
    });
  }

  openOilChangeModal(): void {
    this.formError = '';
    this.showOilModal = true;
  }

  openMaintenanceModal(): void {
    this.formError = '';
    this.showMaintModal = true;
  }

  saveOilChange(): void {
    if (!this.oilVehicleId || !this.oilBrand.trim()) {
      this.formError = 'يرجى اختيار السيارة وإدخال ماركة الزيت';
      return;
    }

    const req: OilChangeRecordRequest = {
      vehicleId: this.oilVehicleId,
      oilBrand: this.oilBrand.trim(),
      oilViscosity: this.oilViscosity,
      oilFilterReplaced: this.oilFilterReplaced,
      changeDate: this.oilChangeDate,
      mileageAtChange: this.oilMileage,
      notes: this.oilNotes.trim() || undefined
    };

    this.maintenanceService.createOilChange(req).subscribe({
      next: () => {
        this.showOilModal = false;
        this.loadAll();
      },
      error: err => {
        this.formError = err.error?.message || 'تعذر تسجيل تغيير الزيت';
      }
    });
  }

  saveMaintenanceRecord(): void {
    if (!this.maintVehicleId || !this.maintServiceTypeId) {
      this.formError = 'يرجى اختيار السيارة ونوع الصيانة';
      return;
    }

    const req: MaintenanceRecordRequest = {
      vehicleId: this.maintVehicleId,
      serviceTypeId: this.maintServiceTypeId,
      lastDate: this.maintDate,
      lastMileage: this.maintMileage,
      notes: this.maintNotes.trim() || undefined
    };

    this.maintenanceService.createMaintenanceRecord(req).subscribe({
      next: () => {
        this.showMaintModal = false;
        this.loadAll();
      },
      error: err => {
        this.formError = err.error?.message || 'تعذر تسجيل الصيانة';
      }
    });
  }
}
