import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AppComponent } from './app.component';
import { AuthService } from './core/services/auth.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should default to catalog tab', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.activeTab).toEqual('catalog');
  });

  it('should redirect unauthenticated users to auth modal on protected tabs', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    app.onViewChange('admin');
    expect(app.showAuthModal).toBe(true);
    expect(app.activeTab).toEqual('catalog');
  });

  it('should allow navigation when authenticated as admin', () => {
    localStorage.setItem('auth_user', JSON.stringify({ id: 1, username: 'admin', role: 'ROLE_ADMIN', email: 'admin@shop.local' }));
    localStorage.setItem('auth_token', 'mock-admin-token');

    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    app.onViewChange('admin');
    expect(app.activeTab).toEqual('admin');

    app.onViewChange('vehicles');
    expect(app.activeTab).toEqual('vehicles');
  });

  it('should block non-vendors from opening the vendor tab', () => {
    localStorage.setItem('auth_user', JSON.stringify({ id: 2, username: 'cust', role: 'ROLE_CUSTOMER', email: 'cust@shop.local' }));
    localStorage.setItem('auth_token', 'mock-customer-token');

    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    app.onViewChange('vendor');
    expect(app.showAuthModal).toBe(true);
    expect(app.activeTab).toEqual('catalog');
  });

  it('should block anonymous users from opening the vendor tab', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    app.onViewChange('vendor');
    expect(app.showAuthModal).toBe(true);
    expect(app.activeTab).toEqual('catalog');
  });

  it('should allow vendors to open the vendor tab and render the vendor dashboard', () => {
    localStorage.setItem('auth_user', JSON.stringify({ id: 3, username: 'vendor', role: 'ROLE_VENDOR', email: 'vendor@shop.local' }));
    localStorage.setItem('auth_token', 'mock-vendor-token');

    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    (compiled.querySelector('.vendor-portal-btn') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(app.activeTab).toEqual('vendor');

    expect(compiled.querySelector('app-vendor-dashboard')).toBeTruthy();
    expect(compiled.querySelector('.vendor-portal-footer')).toBeTruthy();
    expect(compiled.querySelector('.app-footer')).toBeNull();
  });

  it('should not let vendors open the admin tab', () => {
    localStorage.setItem('auth_user', JSON.stringify({ id: 3, username: 'vendor', role: 'ROLE_VENDOR', email: 'vendor@shop.local' }));
    localStorage.setItem('auth_token', 'mock-vendor-token');

    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    app.onViewChange('admin');
    expect(app.showAuthModal).toBe(true);
    expect(app.activeTab).toEqual('catalog');
  });

  it('should send vendors to the vendor tab after login', () => {
    localStorage.setItem('auth_user', JSON.stringify({ id: 3, username: 'vendor', role: 'ROLE_VENDOR', email: 'vendor@shop.local' }));
    localStorage.setItem('auth_token', 'mock-vendor-token');

    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    app.onAuthSuccess();
    expect(app.activeTab).toEqual('vendor');
  });

  it('should send a newly signed-in vendor session to the vendor tab', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    expect(app.activeTab).toEqual('catalog');

    const authService = TestBed.inject(AuthService);
    const httpMock = TestBed.inject(HttpTestingController);
    authService.registerVendor({ username: 'vendor', email: 'vendor@shop.local', password: 'secret123', storeName: 'Vendor Store' } as any).subscribe();
    httpMock.expectOne(req => req.url.endsWith('/register-vendor')).flush({
      success: true,
      data: { token: 'mock-vendor-token', id: 3, username: 'vendor', email: 'vendor@shop.local', role: 'ROLE_VENDOR' }
    });
    fixture.detectChanges();

    expect(app.activeTab).toEqual('vendor');
  });

  it('should open the auth modal from the storefront "Sell with us" footer link', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    const link = (fixture.nativeElement as HTMLElement).querySelector('.sell-with-us-link') as HTMLElement;
    expect(link).toBeTruthy();
    link.click();
    expect(app.showAuthModal).toBe(true);
  });
});
