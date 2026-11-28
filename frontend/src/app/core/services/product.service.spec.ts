import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { Product } from '../models/product.model';
import { Vendor } from '../models/vendor.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ProductService
      ]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch low-stock products with a threshold', () => {
    service.getLowStockProducts(3).subscribe(res => {
      expect(res.data[0].stockQuantity).toBe(1);
    });

    const req = httpMock.expectOne(r => r.url === 'http://localhost:8080/api/admin/products/low-stock');
    expect(req.request.params.get('threshold')).toBe('3');
    req.flush({ success: true, message: 'Low-stock products', data: [{ id: 2, name: 'Air Filter', price: 250, stockQuantity: 1, isActive: true }] });
  });

  it('should fetch low-stock products with the server default', () => {
    service.getLowStockProducts().subscribe();

    const req = httpMock.expectOne(r => r.url === 'http://localhost:8080/api/admin/products/low-stock');
    expect(req.request.params.has('threshold')).toBe(false);
    req.flush({ success: true, message: 'Low-stock products', data: [] });
  });

  it('should fetch active products', () => {
    const mockProducts: Product[] = [
      { id: 1, name: 'Brake Disc', price: 1500, stockQuantity: 5, isActive: true }
    ];

    service.getActiveProducts().subscribe(res => {
      expect(res.data.length).toBe(1);
      expect(res.data[0].name).toBe('Brake Disc');
    });

    const req = httpMock.expectOne('http://localhost:8080/api/products');
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'Products fetched', data: mockProducts });
  });

  it('should search products with query parameter', () => {
    service.searchProducts('Brembo').subscribe();

    const req = httpMock.expectOne('http://localhost:8080/api/products/search?q=Brembo');
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'Results', data: [] });
  });

  it('should fetch public vendors list', () => {
    const mockVendors: Vendor[] = [
      { id: 7, userId: 3, storeName: 'Cairo Parts', slug: 'cairo-parts', status: 'APPROVED', createdAt: '2026-01-01T00:00:00' }
    ];

    service.getVendors().subscribe(res => {
      expect(res.data.length).toBe(1);
      expect(res.data[0].storeName).toBe('Cairo Parts');
    });

    const req = httpMock.expectOne('http://localhost:8080/api/vendors');
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'Vendors fetched', data: mockVendors });
  });
});
