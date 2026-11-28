import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NavbarComponent } from './navbar.component';
import { AuthService } from '../../core/services/auth.service';
import { vi } from 'vitest';

describe('NavbarComponent', () => {
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    fixture.detectChanges();
  });

  it('should create navbar component', () => {
    expect(component).toBeTruthy();
  });

  it('should show customer navigation links when currentTab is catalog', () => {
    fixture.componentRef.setInput('currentTab', 'catalog');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const navLinks = compiled.querySelector('.nav-links');
    const cartBtn = compiled.querySelector('.cart-btn');

    expect(navLinks).toBeTruthy();
    expect(cartBtn).toBeTruthy();
    expect(compiled.querySelector('.admin-mode-indicator')).toBeNull();
  });

  it('should hide customer navigation links and cart button when currentTab is admin', () => {
    fixture.componentRef.setInput('currentTab', 'admin');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const navLinks = compiled.querySelector('.nav-links');
    const cartBtn = compiled.querySelector('.cart-btn');

    expect(navLinks).toBeNull();
    expect(cartBtn).toBeNull();
    expect(compiled.querySelector('.admin-mode-indicator')).toBeTruthy();
  });

  it('should emit viewChange event on tab selection', () => {
    const spy = vi.spyOn(component.viewChange, 'emit');
    component.selectTab('orders');
    expect(component.currentTab).toBe('orders');
    expect(spy).toHaveBeenCalledWith('orders');
  });

  afterEach(() => {
    localStorage.clear();
  });

  function loginAs(role: string): void {
    localStorage.setItem('auth_user', JSON.stringify({ id: 9, username: 'u', role, email: 'u@shop.local' }));
    localStorage.setItem('auth_token', 'mock-token');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    fixture.detectChanges();
  }

  it('should show the vendor portal entry for vendors and navigate to the vendor tab', () => {
    loginAs('ROLE_VENDOR');
    expect(authService.isVendor()).toBe(true);

    const compiled = fixture.nativeElement as HTMLElement;
    const vendorBtn = compiled.querySelector('.vendor-portal-btn') as HTMLButtonElement;
    expect(vendorBtn).toBeTruthy();

    const spy = vi.spyOn(component.viewChange, 'emit');
    vendorBtn.click();
    expect(spy).toHaveBeenCalledWith('vendor');
  });

  it('should not show the vendor portal entry for customers', () => {
    loginAs('ROLE_CUSTOMER');
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.vendor-portal-btn')).toBeNull();
  });

  it('should not show the vendor portal entry for anonymous users', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.vendor-portal-btn')).toBeNull();
  });

  it('should hide customer navigation links and cart button when currentTab is vendor', () => {
    loginAs('ROLE_VENDOR');
    fixture.componentRef.setInput('currentTab', 'vendor');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.nav-links')).toBeNull();
    expect(compiled.querySelector('.cart-btn')).toBeNull();
    expect(compiled.querySelector('.vendor-portal-btn')).toBeNull();
    expect(compiled.querySelector('.vendor-mode-indicator')).toBeTruthy();
  });
});
