import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { VendorService } from './vendor.service';
import { Vendor } from '../models/vendor.model';
import { ProductRequest } from '../models/product.model';

describe('VendorService', () => {
  let service: VendorService;
  let httpMock: HttpTestingController;
  const base = 'http://localhost:8080/api';

  const mockVendor: Vendor = {
    id: 3,
    userId: 7,
    storeName: 'Cairo Parts',
    storeNameAr: 'قطع غيار القاهرة',
    slug: 'cairo-parts',
    status: 'APPROVED',
    createdAt: '2026-01-01T00:00:00'
  };

  const productRequest: ProductRequest = {
    name: 'Oil Filter',
    price: 250,
    categoryId: 1,
    stockQuantity: 10
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        VendorService
      ]
    });
    service = TestBed.inject(VendorService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch the vendor profile', () => {
    service.getProfile().subscribe(res => {
      expect(res.data.slug).toBe('cairo-parts');
    });

    const req = httpMock.expectOne(`${base}/vendor/profile`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'OK', data: mockVendor });
  });

  it('should update the vendor profile', () => {
    service.updateProfile({ description: 'Genuine parts' }).subscribe();

    const req = httpMock.expectOne(`${base}/vendor/profile`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ description: 'Genuine parts' });
    req.flush({ success: true, message: 'OK', data: mockVendor });
  });

  it('should list vendor products', () => {
    service.getProducts().subscribe(res => {
      expect(res.data.length).toBe(1);
    });

    const req = httpMock.expectOne(`${base}/vendor/products`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'OK', data: [{ id: 1, name: 'Oil Filter', price: 250, stockQuantity: 10, isActive: true }] });
  });

  it('should fetch a single vendor product', () => {
    service.getProductById(5).subscribe();

    const req = httpMock.expectOne(`${base}/vendor/products/5`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'OK', data: null });
  });

  it('should create a vendor product', () => {
    service.createProduct(productRequest).subscribe();

    const req = httpMock.expectOne(`${base}/vendor/products`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(productRequest);
    req.flush({ success: true, message: 'Created', data: null });
  });

  it('should update a vendor product', () => {
    service.updateProduct(5, productRequest).subscribe();

    const req = httpMock.expectOne(`${base}/vendor/products/5`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(productRequest);
    req.flush({ success: true, message: 'Updated', data: null });
  });

  it('should delete a vendor product', () => {
    service.deleteProduct(5).subscribe();

    const req = httpMock.expectOne(`${base}/vendor/products/5`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ success: true, message: 'Deleted', data: null });
  });

  it('should list vendor orders', () => {
    service.getOrders().subscribe(res => {
      expect(res.data).toEqual([]);
    });

    const req = httpMock.expectOne(`${base}/vendor/orders`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'OK', data: [] });
  });

  it('should update an order item fulfillment status', () => {
    service.updateOrderItemStatus(12, 34, 'SHIPPED').subscribe();

    const req = httpMock.expectOne(`${base}/vendor/orders/12/items/34/status`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'SHIPPED' });
    req.flush({ success: true, message: 'Updated', data: null });
  });

  it('should list public vendors', () => {
    service.listVendors().subscribe(res => {
      expect(res.data[0].storeName).toBe('Cairo Parts');
    });

    const req = httpMock.expectOne(`${base}/vendors`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'OK', data: [mockVendor] });
  });

  it('should fetch a vendor by slug', () => {
    service.getVendorBySlug('cairo-parts').subscribe(res => {
      expect(res.data.id).toBe(3);
    });

    const req = httpMock.expectOne(`${base}/vendors/cairo-parts`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'OK', data: mockVendor });
  });
});
