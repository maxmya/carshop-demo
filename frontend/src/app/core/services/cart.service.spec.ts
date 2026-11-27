import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';
import { Product } from '../models/product.model';

describe('CartService', () => {
  let service: CartService;

  const mockProduct: Product = {
    id: 1,
    name: 'Motul 300V Oil',
    nameAr: 'زيت موتول',
    price: 1200,
    stockQuantity: 10,
    isActive: true,
    isOil: true
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created and empty by default', () => {
    expect(service).toBeTruthy();
    expect(service.items().length).toBe(0);
    expect(service.itemCount()).toBe(0);
    expect(service.subtotal()).toBe(0);
  });

  it('should add item and update subtotal', () => {
    service.addToCart(mockProduct, 2);
    expect(service.items().length).toBe(1);
    expect(service.itemCount()).toBe(2);
    expect(service.subtotal()).toBe(2400);
  });

  it('should cap addition at stock quantity', () => {
    service.addToCart(mockProduct, 15);
    expect(service.itemCount()).toBe(10);
  });

  it('should update quantity and remove when quantity is 0', () => {
    service.addToCart(mockProduct, 3);
    service.updateQuantity(mockProduct.id, 5);
    expect(service.itemCount()).toBe(5);

    service.updateQuantity(mockProduct.id, 0);
    expect(service.items().length).toBe(0);
  });

  it('should clear cart', () => {
    service.addToCart(mockProduct, 2);
    service.clearCart();
    expect(service.items().length).toBe(0);
  });

  it('should group cart lines by vendor with per-vendor subtotals', () => {
    const vendorPart: Product = { id: 2, name: 'Brake Pad', price: 500, stockQuantity: 5, isActive: true, vendorId: 7, vendorName: 'Cairo Parts' };
    const vendorPart2: Product = { id: 3, name: 'Air Filter', price: 150, stockQuantity: 5, isActive: true, vendorId: 7, vendorName: 'Cairo Parts' };

    service.addToCart(vendorPart, 2);
    service.addToCart(mockProduct, 1);
    service.addToCart(vendorPart2, 1);

    const groups = service.vendorGroups();
    expect(groups.length).toBe(2);
    expect(groups[0].vendorId).toBeNull();
    expect(groups[0].subtotal).toBe(1200);
    expect(groups[1].vendorId).toBe(7);
    expect(groups[1].vendorName).toBe('Cairo Parts');
    expect(groups[1].items.length).toBe(2);
    expect(groups[1].subtotal).toBe(1150);
    expect(service.subtotal()).toBe(2350);
  });
});
