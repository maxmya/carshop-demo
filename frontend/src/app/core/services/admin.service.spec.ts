import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  let service: AdminService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        AdminService
      ]
    });
    service = TestBed.inject(AdminService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch customers', () => {
    service.getCustomers().subscribe(res => {
      expect(res.length).toBe(1);
      expect(res[0].username).toBe('ahmed');
    });

    const req = httpMock.expectOne('/api/admin/customers');
    expect(req.request.method).toBe('GET');
    req.flush({
      success: true,
      message: 'OK',
      data: [{ id: 1, username: 'ahmed', email: 'ahmed@shop.local', ordersCount: 2, totalSpent: 500, vehiclesCount: 1, createdAt: '' }]
    });
  });

  it('should fetch customer overview', () => {
    service.getCustomerOverview(1).subscribe(res => {
      expect(res.customer.username).toBe('ahmed');
    });

    const req = httpMock.expectOne('/api/admin/customers/1/overview');
    expect(req.request.method).toBe('GET');
    req.flush({
      success: true,
      message: 'OK',
      data: {
        customer: { id: 1, username: 'ahmed', email: 'a@b.c', ordersCount: 0, totalSpent: 0, vehiclesCount: 0, createdAt: '' },
        vehicles: [],
        maintenanceRecords: [],
        oilChanges: [],
        orders: []
      }
    });
  });
});
