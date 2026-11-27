import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { AuthResponse } from '../models/user.model';
import { VendorRegisterRequest } from '../models/vendor.model';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const mockAuthResponse: AuthResponse = {
    token: 'jwt.mock.token',
    type: 'Bearer',
    id: 1,
    username: 'admin',
    email: 'admin@carshop.io',
    fullName: 'Shop Administrator',
    role: 'ROLE_ADMIN'
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);

    // Drain any constructor auto-login request if triggered
    const initialReq = httpMock.match('http://localhost:8080/api/auth/login');
    initialReq.forEach(r => r.flush({ success: true, message: 'OK', data: mockAuthResponse, timestamp: '' }));
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should authenticate user and store token', () => {
    service.login({ username: 'admin', password: 'admin123' }).subscribe(res => {
      expect(res.success).toBe(true);
      expect(service.token()).toBe('jwt.mock.token');
      expect(service.isAdmin()).toBe(true);
    });

    const req = httpMock.expectOne('http://localhost:8080/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush({ success: true, message: 'Success', data: mockAuthResponse, timestamp: '' });
  });

  it('should register a vendor and set a vendor session', () => {
    const vendorAuth: AuthResponse = {
      ...mockAuthResponse,
      id: 7,
      username: 'cairoparts',
      email: 'store@cairoparts.eg',
      fullName: 'Cairo Parts Owner',
      role: 'ROLE_VENDOR'
    };
    const request: VendorRegisterRequest = {
      username: 'cairoparts',
      email: 'store@cairoparts.eg',
      password: 'secret123',
      fullName: 'Cairo Parts Owner',
      phone: '01012345678',
      storeName: 'Cairo Parts',
      storeNameAr: 'قطع غيار القاهرة'
    };

    service.registerVendor(request).subscribe(res => {
      expect(res.success).toBe(true);
      expect(service.token()).toBe('jwt.mock.token');
      expect(service.isVendor()).toBe(true);
      expect(service.isAdmin()).toBe(false);
      expect(service.isCustomer()).toBe(false);
    });

    const req = httpMock.expectOne('http://localhost:8080/api/auth/register-vendor');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush({ success: true, message: 'Vendor registered', data: vendorAuth, timestamp: '' });
  });

  it('should not report vendor role for non-vendor users', () => {
    service.login({ username: 'admin', password: 'admin123' }).subscribe(() => {
      expect(service.isVendor()).toBe(false);
    });

    httpMock.expectOne('http://localhost:8080/api/auth/login')
      .flush({ success: true, message: 'Success', data: mockAuthResponse, timestamp: '' });
  });

  it('should clear session on logout', () => {
    service.logout();
    expect(service.token()).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });
});
