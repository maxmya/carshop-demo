import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';
import { Product } from '../models/product.model';

describe('CartService', () => {
  let service: CartService;

  const mockProduct: Product = {
    id: 1,
    name: 'Porsche 911 GT3 RS',
    brand: 'Porsche',
    categoryId: 1,
    price: 220000,
    stockQuantity: 5,
    sku: 'CAR-P911-GT3RS',
    featured: true
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created and start with empty cart', () => {
    expect(service).toBeTruthy();
    expect(service.items().length).toBe(0);
    expect(service.itemCount()).toBe(0);
    expect(service.subtotal()).toBe(0);
  });

  it('should add product to cart and update totals', () => {
    service.addToCart(mockProduct, 2);
    expect(service.items().length).toBe(1);
    expect(service.itemCount()).toBe(2);
    expect(service.subtotal()).toBe(440000);
  });

  it('should cap quantity at product stock limit', () => {
    service.addToCart(mockProduct, 10);
    expect(service.itemCount()).toBe(5);
  });

  it('should update item quantity and remove when quantity reaches zero', () => {
    service.addToCart(mockProduct, 2);
    service.updateQuantity(mockProduct.id, 4);
    expect(service.itemCount()).toBe(4);

    service.updateQuantity(mockProduct.id, 0);
    expect(service.items().length).toBe(0);
  });

  it('should clear cart and toggle drawer visibility', () => {
    service.addToCart(mockProduct, 1);
    expect(service.items().length).toBe(1);

    service.clearCart();
    expect(service.items().length).toBe(0);

    service.openCart();
    expect(service.isOpen()).toBe(true);

    service.closeCart();
    expect(service.isOpen()).toBe(false);
  });
});
