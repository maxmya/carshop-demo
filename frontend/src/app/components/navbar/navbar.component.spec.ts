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
});
