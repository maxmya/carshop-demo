import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { ApiResponse } from '../models/api.model';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/auth';

  private currentUserSignal = signal<User | null>(this.getStoredUser());
  private tokenSignal = signal<string | null>(localStorage.getItem('auth_token'));

  currentUser = this.currentUserSignal.asReadonly();
  token = this.tokenSignal.asReadonly();

  isLoggedIn = computed(() => !!this.currentUserSignal());
  isAdmin = computed(() => this.currentUserSignal()?.role === 'ROLE_ADMIN');
  isCustomer = computed(() => this.currentUserSignal()?.role === 'ROLE_CUSTOMER');

  constructor() {
    // If no user is stored, auto-login as customer for seamless preview
    if (!this.currentUserSignal()) {
      this.quickSwitchRole('ROLE_CUSTOMER').subscribe({
        error: () => {
          // In case backend is not ready, set local fallback user
          this.setLocalFallback('ROLE_CUSTOMER');
        }
      });
    }
  }

  login(request: LoginRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/login`, request).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.setSession(res.data);
        }
      })
    );
  }

  register(request: RegisterRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/register`, request).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.setSession(res.data);
        }
      })
    );
  }

  quickSwitchRole(role: 'ROLE_ADMIN' | 'ROLE_CUSTOMER'): Observable<ApiResponse<AuthResponse>> {
    const creds: LoginRequest = role === 'ROLE_ADMIN'
      ? { username: 'admin', password: 'admin123' }
      : { username: 'customer', password: 'customer123' };

    return this.login(creds);
  }

  setLocalFallback(role: 'ROLE_ADMIN' | 'ROLE_CUSTOMER'): void {
    const fallbackUser: User = role === 'ROLE_ADMIN'
      ? { id: 1, username: 'admin', email: 'admin@carshop.io', fullName: 'Shop Administrator', role: 'ROLE_ADMIN' }
      : { id: 2, username: 'customer', email: 'customer@carshop.io', fullName: 'Alex Driver', role: 'ROLE_CUSTOMER' };

    this.currentUserSignal.set(fallbackUser);
    localStorage.setItem('auth_user', JSON.stringify(fallbackUser));
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    this.tokenSignal.set(null);
    this.currentUserSignal.set(null);
  }

  private setSession(authResponse: AuthResponse): void {
    localStorage.setItem('auth_token', authResponse.token);
    const user: User = {
      id: authResponse.id,
      username: authResponse.username,
      email: authResponse.email,
      fullName: authResponse.fullName,
      role: authResponse.role
    };
    localStorage.setItem('auth_user', JSON.stringify(user));
    this.tokenSignal.set(authResponse.token);
    this.currentUserSignal.set(user);
  }

  private getStoredUser(): User | null {
    const userJson = localStorage.getItem('auth_user');
    if (!userJson) return null;
    try {
      return JSON.parse(userJson) as User;
    } catch {
      return null;
    }
  }
}
