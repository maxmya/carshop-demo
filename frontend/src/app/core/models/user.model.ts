export interface User {
  id: number;
  username: string;
  email: string;
  fullName?: string;
  phone?: string;
  role: 'ROLE_ADMIN' | 'ROLE_CUSTOMER';
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  fullName?: string;
  role: 'ROLE_ADMIN' | 'ROLE_CUSTOMER';
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp?: string;
}
