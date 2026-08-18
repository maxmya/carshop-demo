import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { AppComponent } from './app.component';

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
});
