import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse } from '../models/user.model';
import { CustomerSummary, CustomerOverview, AdminVehicleSummary } from '../models/admin.models';
import { MaintenanceRecord, OilChangeRecord, MaintenanceRecordRequest, OilChangeRecordRequest } from '../models/maintenance.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  private apiUrl = '/api/admin';

  getCustomers(): Observable<CustomerSummary[]> {
    return this.http.get<ApiResponse<CustomerSummary[]>>(`${this.apiUrl}/customers`).pipe(
      map(res => res.data || [])
    );
  }

  getCustomerOverview(id: number): Observable<CustomerOverview> {
    return this.http.get<ApiResponse<CustomerOverview>>(`${this.apiUrl}/customers/${id}/overview`).pipe(
      map(res => res.data)
    );
  }

  getVehiclesSummary(): Observable<AdminVehicleSummary[]> {
    return this.http.get<ApiResponse<AdminVehicleSummary[]>>(`${this.apiUrl}/vehicles/summary`).pipe(
      map(res => res.data || [])
    );
  }

  recordMaintenance(request: MaintenanceRecordRequest): Observable<MaintenanceRecord> {
    return this.http.post<ApiResponse<MaintenanceRecord>>('/api/admin/maintenance/records', request).pipe(
      map(res => res.data)
    );
  }

  recordOilChange(request: OilChangeRecordRequest): Observable<OilChangeRecord> {
    return this.http.post<ApiResponse<OilChangeRecord>>('/api/admin/oil-changes/records', request).pipe(
      map(res => res.data)
    );
  }

  triggerReminderSweep(): Observable<{ notificationsCreated: number }> {
    return this.http.post<ApiResponse<{ notificationsCreated: number }>>('/api/admin/reminders/trigger', {}).pipe(
      map(res => res.data)
    );
  }
}
