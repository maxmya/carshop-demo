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

  it('should fetch all vendors without a status param', () => {
    service.getVendors().subscribe(res => {
      expect(res.length).toBe(1);
      expect(res[0].storeName).toBe('Cairo Parts');
      expect(res[0].productCount).toBe(12);
      expect(res[0].orderCount).toBe(3);
    });

    const req = httpMock.expectOne(r => r.url === '/api/admin/vendors');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.has('status')).toBe(false);
    req.flush({
      success: true,
      message: 'OK',
      data: [{
        id: 5, userId: 9, storeName: 'Cairo Parts', slug: 'cairo-parts', status: 'PENDING',
        createdAt: '2026-11-01T10:00:00', productCount: 12, orderCount: 3
      }]
    });
  });

  it('should pass the status filter when fetching vendors', () => {
    service.getVendors('SUSPENDED').subscribe(res => {
      expect(res).toEqual([]);
    });

    const req = httpMock.expectOne(r => r.url === '/api/admin/vendors');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('status')).toBe('SUSPENDED');
    req.flush({ success: true, message: 'OK', data: null });
  });

  it('should PATCH vendor status', () => {
    service.updateVendorStatus(5, 'APPROVED').subscribe(res => {
      expect(res.status).toBe('APPROVED');
    });

    const req = httpMock.expectOne('/api/admin/vendors/5/status');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'APPROVED' });
    req.flush({
      success: true,
      message: 'OK',
      data: {
        id: 5, userId: 9, storeName: 'Cairo Parts', slug: 'cairo-parts', status: 'APPROVED',
        createdAt: '2026-11-01T10:00:00', productCount: 12, orderCount: 3
      }
    });
  });
});
