# Implementation Plan: FIX-006

## Sub-tasks
1. **Update `NavbarComponent` (`frontend/src/app/components/navbar/navbar.component.ts`)**:
   - Add `@Input() currentTab: 'catalog' | 'vehicles' | 'maintenance' | 'orders' | 'admin' = 'catalog'`.
   - Wrap customer `<nav class="nav-links">` in `*ngIf="currentTab !== 'admin'"`.
   - Wrap `<button type="button" class="cart-btn">` in `*ngIf="currentTab !== 'admin'"`.
   - When `currentTab === 'admin'`, show `<div class="admin-mode-indicator">` and `<button class="btn btn-secondary btn-sm" (click)="selectTab('catalog')">👁️ معاينة المتجر للعملاء</button>`.
2. **Update `AppComponent` (`frontend/src/app/app.component.ts`)**:
   - Pass `[currentTab]="activeTab"` to `<app-navbar>`.
   - Render compact admin footer when `activeTab === 'admin'`.
3. **Verify Tests**:
   - Update `app.component.spec.ts` if needed.
   - Run `npm test` and build bundle.
4. **Deploy & Commit**:
   - Merge into `dev` and restart container.
