export type VendorStatus = 'PENDING' | 'APPROVED' | 'SUSPENDED';

export type VendorOrderItemStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface Vendor {
  id: number;
  userId: number;
  storeName: string;
  storeNameAr?: string;
  slug: string;
  description?: string;
  phone?: string;
  logoUrl?: string;
  status: VendorStatus;
  createdAt: string;
}

export interface VendorRegisterRequest {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phone: string;
  storeName: string;
  storeNameAr?: string;
  description?: string;
}

export interface VendorProfileUpdate {
  storeName?: string;
  storeNameAr?: string;
  description?: string;
  phone?: string;
  logoUrl?: string;
}
