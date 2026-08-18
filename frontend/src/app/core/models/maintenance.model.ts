export interface MaintenanceServiceType {
  id: number;
  name: string;
  nameAr?: string;
  defaultIntervalDays?: number;
  defaultIntervalMileage?: number;
  defaultIntervalKm?: number;
  isActive: boolean;
}

export interface MaintenanceRecord {
  id: number;
  vehicleId: number;
  vehicleName?: string;
  serviceTypeId: number;
  serviceTypeName?: string;
  serviceTypeNameAr?: string;
  lastDate: string;
  lastMileage: number;
  nextDate?: string;
  nextMileage?: number;
  notes?: string;
  createdAt: string;
}

export interface MaintenanceRecordRequest {
  vehicleId: number;
  serviceTypeId: number;
  lastDate: string;
  lastMileage: number;
  nextDate?: string;
  nextMileage?: number;
  notes?: string;
}

export interface OilChangeRecord {
  id: number;
  vehicleId: number;
  vehicleName?: string;
  oilProductId?: number;
  oilBrand?: string;
  oilViscosity?: string;
  oilFilterReplaced?: boolean;
  changeDate: string;
  mileageAtChange: number;
  nextDate?: string;
  nextMileage?: number;
  notes?: string;
  createdAt: string;
}

export interface OilChangeRecordRequest {
  vehicleId: number;
  oilProductId?: number;
  oilBrand?: string;
  oilViscosity?: string;
  oilFilterReplaced?: boolean;
  changeDate: string;
  mileageAtChange: number;
  nextDate?: string;
  nextMileage?: number;
  notes?: string;
}

export interface ReminderNotification {
  id: number;
  targetType: 'OIL_CHANGE' | 'MAINTENANCE';
  targetId: number;
  vehicleId: number;
  vehicleName?: string;
  customerId: number;
  channel: string;
  dueDate?: string;
  dueMileage?: number;
  isSent: boolean;
  sentAt?: string;
  createdAt: string;
}
