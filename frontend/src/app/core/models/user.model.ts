import { Vendor } from './vendor.model';

export type UserRole = 'ROLE_ADMIN' | 'ROLE_CUSTOMER' | 'ROLE_VENDOR';

export interface User {
  id: number;
  username: string;
  email: string;
  fullName?: string;
  phone?: string;
  role: UserRole;
  createdAt?: string;
  vendor?: Vendor | null;
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  fullName?: string;
  role: UserRole;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp?: string;
}
