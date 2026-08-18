export interface Category {
  id: number;
  name: string;
  description?: string;
  icon?: string;
}

export interface Product {
  id: number;
  name: string;
  brand: string;
  modelYear?: number;
  categoryId: number;
  categoryName?: string;
  price: number;
  stockQuantity: number;
  sku: string;
  description?: string;
  imageUrl?: string;
  featured: boolean;
  specifications?: string;
}

export interface ProductRequest {
  name: string;
  brand: string;
  modelYear?: number | null;
  categoryId: number;
  price: number;
  stockQuantity: number;
  sku: string;
  description?: string;
  imageUrl?: string;
  featured?: boolean;
  specifications?: string;
}
