# FEAT-002: Egyptian Auto Parts & Workshop MVP (Phase 1)

## 1. Problem Statement
Implement the Phase 1 MVP for an Egyptian auto parts shop and workshop according to `/home/maxmya/Downloads/plan/phase-1-auto-parts-mvp-agent-plan(1).md`. The application requires:
- Arabic-first RTL customer portal for browsing products, cash-on-delivery checkout, vehicle management, and oil-change/maintenance scheduling.
- Separate, secure admin portal (`/admin`) for catalog, order, vehicle maintenance, and service schedule configuration.
- Removal of hardcoded demo accounts and fake production seed data.
- Configurable initial admin initialization.
- Scheduled backend maintenance reminder job with duplicate prevention.
- Comprehensive unit and integration test suite with strictly >= 70% coverage.

## 2. Scope & Technical Architecture
- **Backend**: Spring Boot 3 + Java 25 runtime with Spring Security JWT, JPA/Hibernate, H2/RDBMS persistence, and `@Scheduled` reminder task.
- **Frontend**: Angular 22 standalone application with Arabic-first Cairo typography, RTL layouts, Angular router separating `/` (Customer Portal) and `/admin` (Admin Portal).
- **Core Entities**:
  - `User`, `Role` (CUSTOMER, ADMIN)
  - `Category` (active flag)
  - `Product` (name, description, price, imageUrl, category, brand, partNumber, isActive, isOil, oilViscosity, oilPackageSize, stockQuantity)
  - `Order`, `OrderItem` (status: PENDING, CONFIRMED, COMPLETED, CANCELLED, customerName, phone, address, notes)
  - `Vehicle` (customer, make, model, year, mileage, plateNumber, nickname)
  - `MaintenanceServiceType` (name, defaultIntervalDays, defaultIntervalKm)
  - `MaintenanceRecord` (vehicle, serviceType, lastDate, lastMileage, nextDate, nextMileage, notes)
  - `OilChangeRecord` (vehicle, oilProduct, changeDate, mileage, nextDate, nextMileage, notes)
  - `ReminderNotification` (recordId, reminderType, sentAt, channel)

## 3. Acceptance Criteria
- [ ] Arabic-first RTL Customer Portal with Home, Catalog, Product Details, Cart, Cash on Delivery Checkout, My Orders, My Vehicles, and Maintenance/Oil Schedules.
- [ ] Separate Admin Portal at `/admin` with protected authentication, KPI dashboard, Product CRUD (including oil attributes), Category management, Order status workflow, Customer vehicle inspection, and Service Schedule configuration.
- [ ] Server-side role enforcement preventing customers from accessing admin endpoints.
- [ ] Customer vehicle and maintenance records strictly isolated by owner.
- [ ] Zero fake demo production data; initial admin securely configurable via environment variables (`APP_ADMIN_USERNAME`, `APP_ADMIN_PASSWORD`).
- [ ] Scheduled backend reminder engine with duplicate prevention.
- [ ] Automated unit and integration test suite with >= 70% first-party code coverage.
