import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { OrderService } from './order.service';
import { Order, OrderRequest } from '../models/order.model';

describe('OrderService', () => {
  let service: OrderService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        OrderService
      ]
    });
    service = TestBed.inject(OrderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should post Cash on Delivery order', () => {
    const mockReq: OrderRequest = {
      customerName: 'Ahmed Ali',
      customerPhone: '01012345678',
      deliveryAddress: 'Cairo',
      items: [{ productId: 1, quantity: 2 }]
    };

    const mockOrder: Order = {
      id: 10,
      orderNumber: 'EG-260818-123',
      customerId: 5,
      customerName: 'Ahmed Ali',
      customerPhone: '01012345678',
      deliveryAddress: 'Cairo',
      status: 'PENDING',
      totalAmount: 3000,
      items: [],
      createdAt: '2026-08-18'
    };

    service.createOrder(mockReq).subscribe(res => {
      expect(res.data.orderNumber).toBe('EG-260818-123');
    });

    const req = httpMock.expectOne('http://localhost:8080/api/orders');
    expect(req.request.method).toBe('POST');
    req.flush({ success: true, message: 'Order created', data: mockOrder });
  });
});
