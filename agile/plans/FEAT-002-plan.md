# Implementation Plan - FEAT-002: Egyptian Auto Parts & Workshop MVP

## 1. Plan Overview
Step-by-step implementation of the Egyptian Auto Parts Shop MVP specified in `phase-1-auto-parts-mvp-agent-plan(1).md`.

## 2. Execution Phases

### Phase 1: Clean Existing Code & Schema Foundation
1. Configure `application.properties` with environment variables for admin setup (`app.admin.username`, `app.admin.password`, `app.admin.email`, `app.admin.fullname`).
2. Remove hardcoded demo auto-initializers and fake product seeding from production runtime.
3. Update Domain Entities:
   - `User`, `Role` (ROLE_CUSTOMER, ROLE_ADMIN)
   - `Category` (`isActive`)
   - `Product` (`partNumber`, `isActive`, `isOil`, `oilViscosity`, `oilPackageSize`)
   - `Order`, `OrderItem` (`status`: PENDING, CONFIRMED, COMPLETED, CANCELLED, `customerName`, `customerPhone`, `deliveryAddress`, `orderNotes`, `totalAmount`)
   - `Vehicle` (`customer`, `make`, `model`, `modelYear`, `currentMileage`, `plateNumber`, `nickname`)
   - `MaintenanceServiceType` (`name`, `defaultIntervalDays`, `defaultIntervalKm`, `isActive`)
   - `MaintenanceRecord` (`vehicle`, `serviceType`, `lastDate`, `lastMileage`, `nextDate`, `nextMileage`, `notes`)
   - `OilChangeRecord` (`vehicle`, `oilProduct`, `changeDate`, `mileage`, `nextDate`, `nextMileage`, `notes`)
   - `ReminderNotification` (`targetType`, `targetId`, `notificationDate`, `channel`, `status`)

### Phase 2: Backend Repositories, Services, and REST Controllers
1. Create/update JPA Repositories with owner-isolation query methods.
2. Implement Services:
   - `AuthService`: secure registration, login, profile, initial admin bootstrapper.
   - `ProductService`: public catalog filtering (active only), admin CRUD (all, including oil attributes), search by name & part number.
   - `CategoryService`: active filtering for public, admin CRUD.
   - `OrderService`: customer COD checkout, order history (customer-isolated), admin order management and status progression.
   - `VehicleService`: customer vehicle management (strictly customer-isolated) and admin vehicle viewing.
   - `MaintenanceService`: oil change records, maintenance schedules, service type configuration.
   - `ReminderService` + `@Scheduled` Job: background checker for due maintenance/oil changes with duplicate notification suppression.
3. Implement REST Controllers:
   - `/api/auth` (login, register, me)
   - `/api/products`, `/api/categories` (public read, admin write)
   - `/api/orders` (customer checkout & history, admin full management)
   - `/api/vehicles` (customer CRUD, isolated by auth token)
   - `/api/maintenance`, `/api/oil-changes` (customer records & schedules, admin oversight)
   - `/api/admin/services` (service type configuration)

### Phase 3: Frontend Architecture & Arabic-First (RTL) Layout
1. Configure Angular routing:
   - Customer Portal: `/` (Home), `/catalog` (Products), `/cart` (Cart & COD Checkout), `/my-orders`, `/my-vehicles`, `/maintenance-schedule`
   - Admin Portal: `/admin` (Login), `/admin/dashboard` (KPIs), `/admin/products`, `/admin/categories`, `/admin/orders`, `/admin/maintenance`
2. Update global styles (`styles.css` & `index.html`):
   - `dir="rtl"`, `lang="ar"`, Google Font 'Cairo' for typography.
   - Egyptian Pound (`ج.م` / EGP) currency formatting.
   - Automotive dark/high-contrast styling optimized for Arabic RTL mobile-first viewport.
3. Implement Standalone Components:
   - Customer Portal: `CustomerNavbar`, `CustomerHome`, `CustomerCatalog`, `ProductDetailModal`, `CartDrawer`, `CheckoutModal`, `MyVehicles`, `MaintenanceSchedule`, `MyOrders`, `AuthModal`.
   - Admin Portal: `AdminLayout`, `AdminLogin`, `AdminDashboard`, `AdminProducts`, `AdminCategories`, `AdminOrders`, `AdminMaintenance`.
4. Implement Frontend Services:
   - `AuthService`, `ProductService`, `OrderService`, `VehicleService`, `MaintenanceService`, `CartService`.

### Phase 4: Automated Testing & Coverage Verification
1. Backend Unit & Integration Tests:
   - Mockito unit tests for all services.
   - MockMvc integration tests for controllers and Spring Security RBAC.
   - Owner-isolation security verification tests.
   - Reminder deduplication unit tests.
   - Verified JaCoCo coverage >= 70%.
2. Frontend Unit Tests:
   - Vitest unit tests for services, routing, cart calculations, and Arabic components.
3. Living Documentation:
   - Update `docs/ARCHITECTURE.md`, `docs/API.md`, `docs/PIPELINE.md`, `docs/DEPLOYMENT.md`.
