import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { Product } from '../models/product.model';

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
});
