import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/user.model';
import { Product, ProductRequest } from '../models/product.model';
import { Order } from '../models/order.model';
import { Vendor, VendorOrderItemStatus, VendorProfileUpdate } from '../models/vendor.model';

@Injectable({
  providedIn: 'root'
})
export class VendorService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api';

  // --- Vendor Profile ---
  getProfile(): Observable<ApiResponse<Vendor>> {
    return this.http.get<ApiResponse<Vendor>>(`${this.apiUrl}/vendor/profile`);
  }

  updateProfile(request: VendorProfileUpdate): Observable<ApiResponse<Vendor>> {
    return this.http.put<ApiResponse<Vendor>>(`${this.apiUrl}/vendor/profile`, request);
  }

  // --- Vendor Products ---
  getProducts(): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/vendor/products`);
  }

  getProductById(id: number): Observable<ApiResponse<Product>> {
    return this.http.get<ApiResponse<Product>>(`${this.apiUrl}/vendor/products/${id}`);
  }

  createProduct(request: ProductRequest): Observable<ApiResponse<Product>> {
    return this.http.post<ApiResponse<Product>>(`${this.apiUrl}/vendor/products`, request);
  }

  updateProduct(id: number, request: ProductRequest): Observable<ApiResponse<Product>> {
    return this.http.put<ApiResponse<Product>>(`${this.apiUrl}/vendor/products/${id}`, request);
  }

  deleteProduct(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/vendor/products/${id}`);
  }

  // --- Vendor Orders ---
  getOrders(): Observable<ApiResponse<Order[]>> {
    return this.http.get<ApiResponse<Order[]>>(`${this.apiUrl}/vendor/orders`);
  }

  updateOrderItemStatus(orderId: number, itemId: number, status: VendorOrderItemStatus): Observable<ApiResponse<Order>> {
    return this.http.patch<ApiResponse<Order>>(
      `${this.apiUrl}/vendor/orders/${orderId}/items/${itemId}/status`,
      { status }
    );
  }

  // --- Public Storefronts ---
  listVendors(): Observable<ApiResponse<Vendor[]>> {
    return this.http.get<ApiResponse<Vendor[]>>(`${this.apiUrl}/vendors`);
  }

  getVendorBySlug(slug: string): Observable<ApiResponse<Vendor>> {
    return this.http.get<ApiResponse<Vendor>>(`${this.apiUrl}/vendors/${encodeURIComponent(slug)}`);
  }
}
