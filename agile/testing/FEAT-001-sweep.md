# Manual Test Sweep - FEAT-001: Car Shop E-Commerce

## Ticket SWEEP-001: Customer Catalog Browsing
- **Preconditions**: Application running with pre-seeded automotive database.
- **Role**: Customer
- **Steps**:
  1. Open application in browser.
  2. Verify vehicle and parts products display with name, price, category, and stock status.
  3. Enter search keyword (e.g., "Mustang" or "Brake").
  4. Filter by category (e.g., "Vehicles").
- **Expected Result**: Product cards dynamically update according to search and category filters.
- **Status**: [ ] Pass / [ ] Fail

## Ticket SWEEP-002: Customer View Product Details
- **Preconditions**: Application loaded on Customer view.
- **Role**: Customer
- **Steps**:
  1. Click "View Details" on any product card.
  2. Inspect modal showing full specs (engine, year, mileage, stock count, SKU).
  3. Close modal.
- **Expected Result**: Modal displays detailed attributes accurately and closes cleanly.
- **Status**: [ ] Pass / [ ] Fail

## Ticket SWEEP-003: Admin Add New Product & Item
- **Preconditions**: Logged in or switched to Admin role.
- **Role**: Admin
- **Steps**:
  1. Navigate to Admin Dashboard.
  2. Click "Add Product".
  3. Fill in product details (Name: "Porsche 911 GT3", Category: "Vehicles", Price: 180000, Stock: 3, Specs: "4.0L Flat-6, 502 HP").
  4. Submit form.
- **Expected Result**: New product appears in Admin management table and immediately renders in Customer catalog.
- **Status**: [ ] Pass / [ ] Fail

## Ticket SWEEP-004: Admin Edit Product & Stock Modification
- **Preconditions**: Admin dashboard active with existing products.
- **Role**: Admin
- **Steps**:
  1. Click "Edit" on an existing product.
  2. Update stock count and price.
  3. Save changes.
- **Expected Result**: Table updates with modified values and reflects in database.
- **Status**: [ ] Pass / [ ] Fail

## Ticket SWEEP-005: Admin Delete Product
- **Preconditions**: Product exists in catalog.
- **Role**: Admin
- **Steps**:
  1. Click "Delete" on target product in Admin Dashboard.
  2. Confirm deletion dialog.
- **Expected Result**: Product is removed from list and database.
- **Status**: [ ] Pass / [ ] Fail

## Ticket SWEEP-006: Role-Based Access Enforcement
- **Preconditions**: Customer role active.
- **Role**: Customer
- **Steps**:
  1. Attempt direct POST/PUT/DELETE request to `/api/products` without Admin token.
- **Expected Result**: Backend returns HTTP 403 Forbidden.
- **Status**: [ ] Pass / [ ] Fail
