import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { Product, ProductRequest } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  const mockProduct: Product = {
    id: 1,
    name: 'BMW M4 Competition',
    brand: 'BMW',
    categoryId: 1,
    price: 82000,
    stockQuantity: 4,
    sku: 'CAR-BMW-M4',
    featured: true
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch all products', () => {
    service.getAllProducts().subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data.length).toBe(1);
      expect(res.data[0].name).toBe('BMW M4 Competition');
    });

    const req = httpMock.expectOne('http://localhost:8080/api/products');
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'Success', data: [mockProduct], timestamp: '' });
  });

  it('should search products with query parameter', () => {
    service.searchProducts('BMW').subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data[0].brand).toBe('BMW');
    });

    const req = httpMock.expectOne('http://localhost:8080/api/products/search?q=BMW');
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'Success', data: [mockProduct], timestamp: '' });
  });

  it('should create new product', () => {
    const payload: ProductRequest = {
      name: 'BMW M4 Competition',
      brand: 'BMW',
      categoryId: 1,
      price: 82000,
      stockQuantity: 4,
      sku: 'CAR-BMW-M4'
    };

    service.createProduct(payload).subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data.id).toBe(1);
    });

    const req = httpMock.expectOne('http://localhost:8080/api/products');
    expect(req.request.method).toBe('POST');
    req.flush({ success: true, message: 'Created', data: mockProduct, timestamp: '' });
  });

  it('should update product stock', () => {
    service.updateStock(1, 10).subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data.stockQuantity).toBe(10);
    });

    const req = httpMock.expectOne('http://localhost:8080/api/products/1/stock');
    expect(req.request.method).toBe('PATCH');
    req.flush({ success: true, message: 'Updated', data: { ...mockProduct, stockQuantity: 10 }, timestamp: '' });
  });

  it('should delete product', () => {
    service.deleteProduct(1).subscribe(res => {
      expect(res.success).toBe(true);
    });

    const req = httpMock.expectOne('http://localhost:8080/api/products/1');
    expect(req.request.method).toBe('DELETE');
    req.flush({ success: true, message: 'Deleted', data: null, timestamp: '' });
  });
});
