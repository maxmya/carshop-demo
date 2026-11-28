import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { VendorDashboardComponent } from './vendor-dashboard.component';
import { Vendor, VendorStatus } from '../../core/models/vendor.model';
import { Product } from '../../core/models/product.model';
import { Order } from '../../core/models/order.model';

const API = 'http://localhost:8080/api';

describe('VendorDashboardComponent', () => {
  let component: VendorDashboardComponent;
  let fixture: ComponentFixture<VendorDashboardComponent>;
  let httpMock: HttpTestingController;

  function mockVendor(status: VendorStatus = 'APPROVED'): Vendor {
    return {
      id: 7, userId: 21, storeName: 'Alex Oils', storeNameAr: 'زيوت الإسكندرية', slug: 'alex-oils',
      phone: '0100', description: 'Oils', status, createdAt: '2026-10-01T10:00:00'
    };
  }

  function mockProducts(): Product[] {
    return [
      { id: 1, name: 'Oil 5W-30', price: 400, stockQuantity: 5, isActive: true, categoryId: 2, vendorId: 7 },
      { id: 2, name: 'Filter', price: 80, stockQuantity: 0, isActive: false, categoryId: 3, vendorId: 7 }
    ];
  }

  function mockOrders(): Order[] {
    return [
      {
        id: 100, orderNumber: 'ORD-100', customerId: 1, customerName: 'Mona', customerPhone: '0111',
        deliveryAddress: 'Cairo, Nasr City', status: 'PENDING', totalAmount: 900, createdAt: '2026-11-20T10:00:00',
        items: [
          { id: 1001, productName: 'Oil 5W-30', quantity: 1, unitPrice: 400, totalPrice: 400, vendorId: 7, fulfillmentStatus: 'PENDING' },
          { id: 1002, productName: 'Filter', quantity: 2, unitPrice: 80, totalPrice: 160, vendorId: 7, fulfillmentStatus: 'DELIVERED' },
          { id: 1003, productName: 'Other vendor tyre', quantity: 1, unitPrice: 340, totalPrice: 340, vendorId: 9, fulfillmentStatus: 'PENDING' }
        ]
      },
      {
        id: 101, orderNumber: 'ORD-101', customerId: 2, customerName: 'Omar', customerPhone: '0122',
        deliveryAddress: 'Giza', status: 'COMPLETED', totalAmount: 800, createdAt: '2026-11-21T10:00:00',
        items: [
          { id: 1004, productName: 'Oil 5W-30', quantity: 2, unitPrice: 400, totalPrice: 800, vendorId: 7, fulfillmentStatus: 'DELIVERED' }
        ]
      }
    ];
  }

  async function setup(status: VendorStatus = 'APPROVED'): Promise<void> {
    localStorage.setItem('auth_user', JSON.stringify({ id: 21, username: 'alex', role: 'ROLE_VENDOR', email: 'alex@shop.local' }));
    localStorage.setItem('auth_token', 'mock-vendor-token');

    await TestBed.configureTestingModule({
      imports: [VendorDashboardComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(VendorDashboardComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    httpMock.expectOne(`${API}/vendor/profile`).flush({ success: true, message: 'OK', data: mockVendor(status) });
    httpMock.expectOne(`${API}/vendor/products`).flush({ success: true, message: 'OK', data: mockProducts() });
    httpMock.expectOne(`${API}/categories`).flush({
      success: true, message: 'OK',
      data: [{ id: 2, name: 'Oils', nameAr: 'زيوت', isActive: true }, { id: 3, name: 'Filters', isActive: true }]
    });
    httpMock.expectOne(`${API}/vendor/orders`).flush({ success: true, message: 'OK', data: mockOrders() });
    fixture.detectChanges();
  }

  afterEach(() => {
    localStorage.clear();
    httpMock.verify();
  });

  describe('approved vendor', () => {
    beforeEach(async () => {
      await setup('APPROVED');
    });

    it('should create and load vendor data', () => {
      expect(component).toBeTruthy();
      expect(component.vendor?.id).toBe(7);
      expect(component.products.length).toBe(2);
      expect(component.categories.length).toBe(2);
      expect(component.orders.length).toBe(2);
      expect(component.isApproved).toBe(true);
    });

    it('should show the status badge and no restriction banner', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.status-badge.status-approved')?.textContent?.trim()).toBe('معتمد');
      expect(el.querySelector('.status-banner')).toBeNull();
    });

    it('should edit the store profile through VendorService', () => {
      component.startEditProfile();
      component.profileForm.storeNameAr = ' زيوت الإسكندرية الجديدة ';
      component.profileForm.phone = '0155';
      component.saveProfile();

      const req = httpMock.expectOne(`${API}/vendor/profile`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body.storeName).toBe('Alex Oils');
      expect(req.request.body.storeNameAr).toBe('زيوت الإسكندرية الجديدة');
      expect(req.request.body.phone).toBe('0155');
      req.flush({ success: true, message: 'OK', data: { ...mockVendor(), storeNameAr: 'زيوت الإسكندرية الجديدة', phone: '0155' } });

      expect(component.editingProfile).toBe(false);
      expect(component.vendor?.phone).toBe('0155');
    });

    it('should not save a profile without a store name', () => {
      component.startEditProfile();
      component.profileForm.storeName = '  ';
      component.saveProfile();
      httpMock.expectNone(`${API}/vendor/profile`);
      expect(component.profileError).toBeTruthy();
    });

    it('should create a product and reload the list', () => {
      component.openCreateProduct();
      expect(component.productForm.categoryId).toBe(2);
      component.productForm.name = 'Brake Pads';
      component.productForm.price = 250;
      component.productForm.stockQuantity = 4;
      component.saveProduct();

      const req = httpMock.expectOne(`${API}/vendor/products`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body.name).toBe('Brake Pads');
      expect(req.request.body.categoryId).toBe(2);
      expect(req.request.body.isOil).toBe(false);
      expect(req.request.body.oilViscosity).toBeUndefined();
      req.flush({ success: true, message: 'OK', data: { id: 3, name: 'Brake Pads', price: 250, stockQuantity: 4, isActive: true } });

      const reload = httpMock.expectOne(`${API}/vendor/products`);
      expect(reload.request.method).toBe('GET');
      reload.flush({ success: true, message: 'OK', data: [...mockProducts(), { id: 3, name: 'Brake Pads', price: 250, stockQuantity: 4, isActive: true }] });

      expect(component.showProductForm).toBe(false);
      expect(component.products.length).toBe(3);
    });

    it('should edit an existing product via PUT', () => {
      component.openEditProduct(component.products[0]);
      component.productForm.price = 450;
      component.saveProduct();

      const req = httpMock.expectOne(`${API}/vendor/products/1`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body.price).toBe(450);
      expect(req.request.body.name).toBe('Oil 5W-30');
      req.flush({ success: true, message: 'OK', data: { ...mockProducts()[0], price: 450 } });

      httpMock.expectOne(`${API}/vendor/products`).flush({ success: true, message: 'OK', data: mockProducts() });
    });

    it('should toggle active and adjust stock through updateProduct', () => {
      component.toggleActive(component.products[1]);
      const toggleReq = httpMock.expectOne(`${API}/vendor/products/2`);
      expect(toggleReq.request.method).toBe('PUT');
      expect(toggleReq.request.body.isActive).toBe(true);
      toggleReq.flush({ success: true, message: 'OK', data: { ...mockProducts()[1], isActive: true } });
      expect(component.products[1].isActive).toBe(true);

      component.adjustStock(component.products[0], 1);
      const stockReq = httpMock.expectOne(`${API}/vendor/products/1`);
      expect(stockReq.request.body.stockQuantity).toBe(6);
      stockReq.flush({ success: true, message: 'OK', data: { ...mockProducts()[0], stockQuantity: 6 } });
      expect(component.products[0].stockQuantity).toBe(6);

      // Stock never goes below zero
      component.adjustStock(component.products[1], -1);
      httpMock.expectNone(`${API}/vendor/products/2`);
    });

    it('should delete a product after confirmation', () => {
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
      component.deleteProduct(component.products[0]);
      const req = httpMock.expectOne(`${API}/vendor/products/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush({ success: true, message: 'OK', data: null });
      expect(component.products.map(p => p.id)).toEqual([2]);
      confirmSpy.mockRestore();
    });

    it('should not delete when confirmation is cancelled', () => {
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
      component.deleteProduct(component.products[0]);
      httpMock.expectNone(`${API}/vendor/products/1`);
      expect(component.products.length).toBe(2);
      confirmSpy.mockRestore();
    });

    it('should show only this vendor items with delivery info in orders tab', () => {
      component.selectTab('orders');
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement;
      const cards = el.querySelectorAll('.order-card');
      expect(cards.length).toBe(2);
      expect(cards[0].querySelectorAll('.order-item-row').length).toBe(2);
      expect(cards[0].textContent).not.toContain('Other vendor tyre');
      expect(cards[0].querySelector('.delivery-info')?.textContent).toContain('Cairo, Nasr City');
      expect(cards[0].querySelector('.delivery-info')?.textContent).toContain('0111');
      expect(component.getOrderVendorTotal(component.orders[0])).toBe(560);
      expect(cards[0].querySelectorAll('.item-status-select').length).toBe(2);
    });

    it('should update an order item fulfillment status via PATCH', () => {
      const order = component.orders[0];
      component.updateItemStatus(order, order.items[0], 'SHIPPED');

      const req = httpMock.expectOne(`${API}/vendor/orders/100/items/1001/status`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({ status: 'SHIPPED' });
      const updated = mockOrders()[0];
      updated.items[0].fulfillmentStatus = 'SHIPPED';
      req.flush({ success: true, message: 'OK', data: updated });

      expect(component.orders[0].items[0].fulfillmentStatus).toBe('SHIPPED');
      expect(component.updatingItemId).toBeNull();
    });

    it('should compute stats from own items only', () => {
      expect(component.getPendingItemsCount()).toBe(1);
      expect(component.getDeliveredRevenue()).toBe(960);

      component.selectTab('stats');
      fixture.detectChanges();
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.stat-products')?.textContent?.trim()).toBe('2');
      expect(el.querySelector('.stat-pending')?.textContent?.trim()).toBe('1');
    });
  });

  describe('pending vendor', () => {
    beforeEach(async () => {
      await setup('PENDING');
    });

    it('should show the pending banner and disable product actions', () => {
      expect(component.isApproved).toBe(false);
      component.selectTab('products');
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.status-banner')?.textContent).toContain('قيد المراجعة');
      expect((el.querySelector('.add-product-btn') as HTMLButtonElement).disabled).toBe(true);
      expect((el.querySelector('.edit-product-btn') as HTMLButtonElement).disabled).toBe(true);
      expect((el.querySelector('.delete-product-btn') as HTMLButtonElement).disabled).toBe(true);
      expect((el.querySelector('.active-toggle-btn') as HTMLButtonElement).disabled).toBe(true);
    });

    it('should block product mutations in code', () => {
      component.openCreateProduct();
      expect(component.showProductForm).toBe(false);
      component.productForm.name = 'X';
      component.productForm.categoryId = 2;
      component.saveProduct();
      component.toggleActive(component.products[0]);
      component.adjustStock(component.products[0], 1);
      component.deleteProduct(component.products[0]);
      httpMock.expectNone(`${API}/vendor/products`);
      httpMock.expectNone(`${API}/vendor/products/1`);
    });
  });

  describe('suspended vendor', () => {
    beforeEach(async () => {
      await setup('SUSPENDED');
    });

    it('should show the suspended banner and status badge', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.status-banner.suspended')).toBeTruthy();
      expect(el.querySelector('.status-badge.status-suspended')?.textContent?.trim()).toBe('موقوف');
      expect(component.isApproved).toBe(false);
    });
  });
});
