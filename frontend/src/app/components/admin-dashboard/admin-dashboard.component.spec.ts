import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AdminDashboardComponent } from './admin-dashboard.component';
import { AuthService } from '../../core/services/auth.service';
import { AdminVendorSummary } from '../../core/services/admin.service';
import { Order } from '../../core/models/order.model';

describe('AdminDashboardComponent', () => {
  let component: AdminDashboardComponent;
  let fixture: ComponentFixture<AdminDashboardComponent>;
  let httpMock: HttpTestingController;
  let authService: AuthService;

  beforeEach(async () => {
    localStorage.setItem('auth_user', JSON.stringify({ id: 1, username: 'admin', role: 'ROLE_ADMIN', email: 'admin@shop.local' }));
    localStorage.setItem('auth_token', 'mock-admin-token');

    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminDashboardComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    fixture.detectChanges();

    // Flush initial requests triggered by ngOnInit when admin
    const reqProducts = httpMock.expectOne('http://localhost:8080/api/admin/products');
    reqProducts.flush({ success: true, message: 'OK', data: [] });

    const reqCategories = httpMock.expectOne('http://localhost:8080/api/admin/categories');
    reqCategories.flush({ success: true, message: 'OK', data: [] });

    const reqCustomers = httpMock.expectOne('/api/admin/customers');
    reqCustomers.flush({ success: true, message: 'OK', data: [] });

    const reqVehicles = httpMock.expectOne('/api/admin/vehicles/summary');
    reqVehicles.flush({ success: true, message: 'OK', data: [] });

    const reqOrders = httpMock.expectOne('http://localhost:8080/api/admin/orders');
    reqOrders.flush({ success: true, message: 'OK', data: [] });

    const reqServiceTypes = httpMock.expectOne('http://localhost:8080/api/admin/maintenance/service-types');
    reqServiceTypes.flush({ success: true, message: 'OK', data: [] });

    const reqVendors = httpMock.expectOne('/api/admin/vendors');
    reqVendors.flush({ success: true, message: 'OK', data: mockVendors() });
  });

  function mockVendors(): AdminVendorSummary[] {
    return [
      { id: 1, userId: 11, storeName: 'Cairo Parts', storeNameAr: 'قطع غيار القاهرة', slug: 'cairo-parts', status: 'PENDING', createdAt: '2026-11-01T10:00:00', ownerUsername: 'cairo', productCount: 4, orderCount: 0 },
      { id: 2, userId: 12, storeName: 'Alex Oils', slug: 'alex-oils', status: 'APPROVED', createdAt: '2026-10-01T10:00:00', ownerUsername: 'alex', productCount: 20, orderCount: 7 },
      { id: 3, userId: 13, storeName: 'Giza Tyres', slug: 'giza-tyres', status: 'SUSPENDED', createdAt: '2026-09-01T10:00:00', ownerUsername: 'giza', productCount: 2, orderCount: 1 }
    ];
  }

  afterEach(() => {
    localStorage.clear();
    httpMock.verify();
  });

  it('should create admin dashboard component', () => {
    expect(component).toBeTruthy();
  });

  it('should load vendors and count them by status', () => {
    expect(component.vendors.length).toBe(3);
    expect(component.getVendorCountByStatus('PENDING')).toBe(1);
    expect(component.getVendorCountByStatus('APPROVED')).toBe(1);
    expect(component.getVendorCountByStatus('SUSPENDED')).toBe(1);
  });

  it('should filter vendors by status and search text', () => {
    component.vendorStatusFilter = 'APPROVED';
    expect(component.filteredVendors.map(v => v.id)).toEqual([2]);

    component.vendorStatusFilter = '';
    component.vendorSearch = 'القاهرة';
    expect(component.filteredVendors.map(v => v.id)).toEqual([1]);

    component.vendorSearch = 'giza';
    expect(component.filteredVendors.map(v => v.id)).toEqual([3]);
  });

  it('should render the vendors tab with product and order counts', () => {
    component.activeTab = 'vendors';
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const rows = el.querySelectorAll('.vendors-table tbody tr');
    expect(rows.length).toBe(3);
    expect(rows[1].querySelector('.vendor-product-count')?.textContent?.trim()).toBe('20');
    expect(rows[1].querySelector('.vendor-order-count')?.textContent?.trim()).toBe('7');
    // Pending vendor can be approved or suspended; approved only suspended; suspended only approved.
    expect(rows[0].querySelector('.vendor-approve-btn')).toBeTruthy();
    expect(rows[0].querySelector('.vendor-suspend-btn')).toBeTruthy();
    expect(rows[1].querySelector('.vendor-approve-btn')).toBeNull();
    expect(rows[2].querySelector('.vendor-suspend-btn')).toBeNull();
  });

  it('should approve a vendor via PATCH and update the row', () => {
    const pending = component.vendors[0];
    component.setVendorStatus(pending, 'APPROVED');

    const req = httpMock.expectOne('/api/admin/vendors/1/status');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'APPROVED' });
    req.flush({ success: true, message: 'OK', data: { ...pending, status: 'APPROVED' } });

    expect(component.vendors[0].status).toBe('APPROVED');
    expect(component.vendors[0].productCount).toBe(4);
    expect(component.getVendorCountByStatus('PENDING')).toBe(0);
    expect(component.vendorUpdatingId).toBeNull();
  });

  it('should suspend a vendor after confirmation', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const approved = component.vendors[1];
    component.setVendorStatus(approved, 'SUSPENDED');

    const req = httpMock.expectOne('/api/admin/vendors/2/status');
    expect(req.request.body).toEqual({ status: 'SUSPENDED' });
    req.flush({ success: true, message: 'OK', data: { ...approved, status: 'SUSPENDED' } });

    expect(confirmSpy).toHaveBeenCalled();
    expect(component.vendors[1].status).toBe('SUSPENDED');
    confirmSpy.mockRestore();
  });

  it('should not suspend a vendor when confirmation is cancelled', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    component.setVendorStatus(component.vendors[1], 'SUSPENDED');
    httpMock.expectNone('/api/admin/vendors/2/status');
    expect(component.vendors[1].status).toBe('APPROVED');
    confirmSpy.mockRestore();
  });

  it('should list distinct vendor names for an order, falling back to the house store', () => {
    const order = {
      id: 1, orderNumber: 'ORD-1', customerId: 1, customerName: 'A', customerPhone: '1',
      deliveryAddress: 'x', status: 'PENDING', totalAmount: 100, createdAt: '',
      items: [
        { productName: 'P1', quantity: 1, unitPrice: 10, totalPrice: 10, vendorId: 2, vendorName: 'Alex Oils' },
        { productName: 'P2', quantity: 1, unitPrice: 10, totalPrice: 10, vendorId: 2, vendorName: 'Alex Oils' },
        { productName: 'P3', quantity: 1, unitPrice: 10, totalPrice: 10, vendorId: null, vendorName: null }
      ]
    } as Order;
    expect(component.getOrderVendorNames(order)).toEqual(['Alex Oils', component.houseStoreLabel]);
    expect(component.getOrderVendorNames({ ...order, items: [] })).toEqual([component.houseStoreLabel]);
  });

  it('should show a vendor column in the products table', () => {
    component.products = [
      { id: 1, name: 'Oil', price: 100, stockQuantity: 5, isActive: true, vendorId: 2, vendorName: 'Alex Oils' },
      { id: 2, name: 'Filter', price: 50, stockQuantity: 5, isActive: true }
    ];
    component.activeTab = 'products';
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const headers = Array.from(el.querySelectorAll('thead th')).map(th => th.textContent?.trim());
    expect(headers).toContain('التاجر');
    const vendorCells = Array.from(el.querySelectorAll('tbody td.vendor-cell')).map(td => td.textContent?.trim());
    expect(vendorCells[0]).toContain('Alex Oils');
    expect(vendorCells[1]).toContain(component.houseStoreLabel);
  });

  it('should switch across all 6 admin tabs correctly', () => {
    expect(component.activeTab).toBe('dashboard');

    component.activeTab = 'products';
    expect(component.activeTab).toBe('products');

    component.activeTab = 'customers';
    expect(component.activeTab).toBe('customers');

    component.activeTab = 'vehicles';
    expect(component.activeTab).toBe('vehicles');

    component.activeTab = 'orders';
    expect(component.activeTab).toBe('orders');

    component.activeTab = 'settings';
    expect(component.activeTab).toBe('settings');
  });

  it('should calculate operational metrics correctly with empty data', () => {
    expect(component.getPendingOrdersCount()).toBe(0);
    expect(component.getDueVehiclesCount()).toBe(0);
    expect(component.getTodayOrdersCount()).toBe(0);
  });
});
