# FEAT-004: Admin Portal Strict Scope & Role Separation

## Metadata
- **ID**: FEAT-004
- **Branch**: `feature/FEAT-004-admin-portal-strict-scope`
- **Specification**: `/home/maxmya/Downloads/plan/admin-portal-strict-scope.md`
- **Status**: IN_PROGRESS

## Objective
Refactor and build the dedicated, strictly scoped internal Admin Management Portal according to `admin-portal-strict-scope.md`. Completely separate the customer portal from the shop manager portal, providing 6 dedicated management sections: Dashboard, Products & Pricing, Customers Directory & 360° History, Vehicles & Maintenance Tracker, Order Lifecycle Management, and Service Settings.

## Acceptance Criteria
1. **Strict Role Separation**: Admin does NOT have customer-mode features (no shopping cart, no checkout, no "my vehicles", no "my orders").
2. **Dashboard**: Operational real-time stats (Pending orders, today's orders, upcoming oil/service due, customer count, inventory units).
3. **Products & Pricing**: Full product CRUD with active/disabled toggle, stock adjustment, oil specs, and real-time price updates.
4. **Customers Directory**: Complete customer table with order count, last order date, and 360° detail drawer (vehicles, maintenance, orders).
5. **Vehicles & Maintenance**: All shop vehicles, upcoming & overdue oil/maintenance records, and ability to record/update services on behalf of customers.
6. **Orders Management**: All customer COD orders with detailed line items, customer address, and status progression (`PENDING` -> `CONFIRMED` -> `PREPARING` -> `COMPLETED` / `CANCELLED`).
7. **Settings**: Standard maintenance intervals and reminder triggers.
8. **Test Coverage**: Maintain first-party test coverage strictly >=70%.
