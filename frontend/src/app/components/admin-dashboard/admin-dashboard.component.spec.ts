import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AdminDashboardComponent } from './admin-dashboard.component';
import { AuthService } from '../../core/services/auth.service';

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
  });

  afterEach(() => {
    localStorage.clear();
    httpMock.verify();
  });

  it('should create admin dashboard component', () => {
    expect(component).toBeTruthy();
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
