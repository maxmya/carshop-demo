import { Vehicle } from './vehicle.model';
import { MaintenanceRecord, OilChangeRecord } from './maintenance.model';
import { Order } from './order.model';

export interface CustomerSummary {
  id: number;
  username: string;
  email: string;
  fullName?: string;
  phone?: string;
  createdAt: string;
  ordersCount: number;
  totalSpent: number;
  vehiclesCount: number;
  lastOrderDate?: string;
}

export interface CustomerOverview {
  customer: CustomerSummary;
  vehicles: Vehicle[];
  maintenanceRecords: MaintenanceRecord[];
  oilChanges: OilChangeRecord[];
  orders: Order[];
}

export interface AdminVehicleSummary {
  vehicle: Vehicle;
  customerId?: number;
  customerName?: string;
  customerPhone?: string;
  lastOilChangeDate?: string;
  nextOilChangeDate?: string;
  nextOilChangeMileage?: number;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
}
