import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/user.model';
import {
  MaintenanceRecord,
  MaintenanceRecordRequest,
  MaintenanceServiceType,
  OilChangeRecord,
  OilChangeRecordRequest,
  ReminderNotification
} from '../models/maintenance.model';

@Injectable({
  providedIn: 'root'
})
export class MaintenanceService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api';

  // --- Service Types ---
  getActiveServiceTypes(): Observable<ApiResponse<MaintenanceServiceType[]>> {
    return this.http.get<ApiResponse<MaintenanceServiceType[]>>(`${this.apiUrl}/maintenance/service-types`);
  }

  getAllServiceTypesAdmin(): Observable<ApiResponse<MaintenanceServiceType[]>> {
    return this.http.get<ApiResponse<MaintenanceServiceType[]>>(`${this.apiUrl}/admin/maintenance/service-types`);
  }

  createServiceType(type: Partial<MaintenanceServiceType>): Observable<ApiResponse<MaintenanceServiceType>> {
    return this.http.post<ApiResponse<MaintenanceServiceType>>(`${this.apiUrl}/admin/maintenance/service-types`, type);
  }

  updateServiceType(id: number, type: Partial<MaintenanceServiceType>): Observable<ApiResponse<MaintenanceServiceType>> {
    return this.http.put<ApiResponse<MaintenanceServiceType>>(`${this.apiUrl}/admin/maintenance/service-types/${id}`, type);
  }

  // --- Oil Changes ---
  getMyOilChanges(): Observable<ApiResponse<OilChangeRecord[]>> {
    return this.http.get<ApiResponse<OilChangeRecord[]>>(`${this.apiUrl}/oil-changes/my-records`);
  }

  getVehicleOilChanges(vehicleId: number): Observable<ApiResponse<OilChangeRecord[]>> {
    return this.http.get<ApiResponse<OilChangeRecord[]>>(`${this.apiUrl}/oil-changes/vehicle/${vehicleId}`);
  }

  createOilChange(request: OilChangeRecordRequest): Observable<ApiResponse<OilChangeRecord>> {
    return this.http.post<ApiResponse<OilChangeRecord>>(`${this.apiUrl}/oil-changes/records`, request);
  }

  // --- Maintenance Records ---
  getMyMaintenanceRecords(): Observable<ApiResponse<MaintenanceRecord[]>> {
    return this.http.get<ApiResponse<MaintenanceRecord[]>>(`${this.apiUrl}/maintenance/my-records`);
  }

  getVehicleMaintenanceRecords(vehicleId: number): Observable<ApiResponse<MaintenanceRecord[]>> {
    return this.http.get<ApiResponse<MaintenanceRecord[]>>(`${this.apiUrl}/maintenance/vehicle/${vehicleId}`);
  }

  createMaintenanceRecord(request: MaintenanceRecordRequest): Observable<ApiResponse<MaintenanceRecord>> {
    return this.http.post<ApiResponse<MaintenanceRecord>>(`${this.apiUrl}/maintenance/records`, request);
  }

  // --- Reminders ---
  getMyReminders(): Observable<ApiResponse<ReminderNotification[]>> {
    return this.http.get<ApiResponse<ReminderNotification[]>>(`${this.apiUrl}/reminders/my-reminders`);
  }

  triggerReminderSweep(): Observable<ApiResponse<{ notificationsCreated: number }>> {
    return this.http.post<ApiResponse<{ notificationsCreated: number }>>(`${this.apiUrl}/admin/reminders/trigger`, {});
  }
}
