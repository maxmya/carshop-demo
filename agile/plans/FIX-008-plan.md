# Implementation Plan: FIX-008

## Sub-tasks
1. **`app.component.ts`**:
   - Implement an Angular `effect()` inside constructor tracking `authService.isLoggedIn` and `authService.isAdmin`.
   - If not admin while `activeTab === 'admin'`, immediately set `this.activeTab = 'catalog'`.
   - If not logged in while `activeTab` is a protected tab (`'admin' | 'vehicles' | 'maintenance' | 'orders'`), immediately set `this.activeTab = 'catalog'`.
2. **`navbar.component.ts`**:
   - In `logout()` handler, call `authService.logout()` and emit `viewChange.emit('catalog')`.
3. **`admin-dashboard.component.ts`**:
   - Add guard check & effect to wipe memory cache of all customers, orders, and vehicle data when admin session ends.
4. **Verification & Testing**:
   - Run tests for app and navbar components.
   - Build and redeploy Docker containers.
