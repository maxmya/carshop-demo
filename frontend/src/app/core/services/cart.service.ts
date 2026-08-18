import { Injectable, computed, signal } from '@angular/core';
import { CartItem } from '../models/cart.model';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private itemsSignal = signal<CartItem[]>(this.getStoredCart());
  private isOpenSignal = signal<boolean>(false);

  items = this.itemsSignal.asReadonly();
  isOpen = this.isOpenSignal.asReadonly();

  itemCount = computed(() =>
    this.itemsSignal().reduce((acc, item) => acc + item.quantity, 0)
  );

  subtotal = computed(() =>
    this.itemsSignal().reduce((acc, item) => acc + (item.product.price * item.quantity), 0)
  );

  addToCart(product: Product, quantity = 1): void {
    const current = this.itemsSignal();
    const existingIndex = current.findIndex(item => item.product.id === product.id);

    if (existingIndex > -1) {
      const updated = [...current];
      const newQty = updated[existingIndex].quantity + quantity;
      // Cap at available stock
      updated[existingIndex].quantity = Math.min(newQty, product.stockQuantity);
      this.itemsSignal.set(updated);
    } else {
      const initialQty = Math.min(quantity, product.stockQuantity);
      this.itemsSignal.set([...current, { product, quantity: initialQty }]);
    }

    this.saveToStorage();
    this.openCart();
  }

  removeFromCart(productId: number): void {
    const updated = this.itemsSignal().filter(item => item.product.id !== productId);
    this.itemsSignal.set(updated);
    this.saveToStorage();
  }

  updateQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    const updated = this.itemsSignal().map(item => {
      if (item.product.id === productId) {
        const cappedQty = Math.min(quantity, item.product.stockQuantity);
        return { ...item, quantity: cappedQty };
      }
      return item;
    });

    this.itemsSignal.set(updated);
    this.saveToStorage();
  }

  clearCart(): void {
    this.itemsSignal.set([]);
    this.saveToStorage();
  }

  openCart(): void {
    this.isOpenSignal.set(true);
  }

  closeCart(): void {
    this.isOpenSignal.set(false);
  }

  toggleCart(): void {
    this.isOpenSignal.set(!this.isOpenSignal());
  }

  private saveToStorage(): void {
    localStorage.setItem('cart_items', JSON.stringify(this.itemsSignal()));
  }

  private getStoredCart(): CartItem[] {
    const stored = localStorage.getItem('cart_items');
    if (!stored) return [];
    try {
      return JSON.parse(stored) as CartItem[];
    } catch {
      return [];
    }
  }
}
