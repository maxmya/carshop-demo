import { VendorOrderItemStatus } from './vendor.model';

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'COMPLETED' | 'CANCELLED';

export interface OrderItem {
  id?: number;
  productId?: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  /** Selling vendor; null/undefined means the house store. */
  vendorId?: number | null;
  vendorName?: string | null;
  fulfillmentStatus?: VendorOrderItemStatus | null;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerId: number;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  orderNotes?: string;
  status: OrderStatus;
  totalAmount: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt?: string;
}

export interface OrderItemRequest {
  productId: number;
  quantity: number;
}

export interface OrderRequest {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  orderNotes?: string;
  items: OrderItemRequest[];
}
