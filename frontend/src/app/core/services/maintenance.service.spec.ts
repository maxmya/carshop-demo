import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MaintenanceService } from './maintenance.service';
import { MaintenanceServiceType, OilChangeRecord } from '../models/maintenance.model';

describe('MaintenanceService', () => {
  let service: MaintenanceService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        MaintenanceService
      ]
    });
    service = TestBed.inject(MaintenanceService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch active service types', () => {
    const mockTypes: MaintenanceServiceType[] = [
      { id: 1, name: 'Engine Oil Change', nameAr: 'تغيير زيت المحرك', defaultIntervalDays: 180, defaultIntervalMileage: 10000, isActive: true }
    ];

    service.getActiveServiceTypes().subscribe(res => {
      expect(res.data.length).toBe(1);
      expect(res.data[0].nameAr).toBe('تغيير زيت المحرك');
    });

    const req = httpMock.expectOne('http://localhost:8080/api/maintenance/service-types');
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'Types fetched', data: mockTypes });
  });

  it('should fetch my oil change records', () => {
    const mockRecords: OilChangeRecord[] = [
      { id: 10, vehicleId: 1, oilBrand: 'Mobil', changeDate: '2026-08-01', mileageAtChange: 60000, createdAt: '2026-08-01' }
    ];

    service.getMyOilChanges().subscribe(res => {
      expect(res.data.length).toBe(1);
    });

    const req = httpMock.expectOne('http://localhost:8080/api/oil-changes/my-records');
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'Records fetched', data: mockRecords });
  });
});
