export interface Category {
  id: number;
  name: string;
  nameAr?: string;
  description?: string;
  icon?: string;
  isActive: boolean;
}

export interface Product {
  id: number;
  name: string;
  nameAr?: string;
  description?: string;
  price: number;
  imageUrl?: string;
  categoryId?: number;
  categoryName?: string;
  categoryNameAr?: string;
  brand?: string;
  partNumber?: string;
  oemNumber?: string;
  stockQuantity: number;
  isActive: boolean;
  isOil?: boolean;
  oilViscosity?: string;
  oilPackageSize?: string;
  featured?: boolean;
  specifications?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductRequest {
  name: string;
  nameAr?: string;
  description?: string;
  price: number;
  imageUrl?: string;
  categoryId: number;
  brand?: string;
  partNumber?: string;
  oemNumber?: string;
  stockQuantity: number;
  isActive?: boolean;
  isOil?: boolean;
  oilViscosity?: string;
  oilPackageSize?: string;
  featured?: boolean;
  specifications?: string;
}
