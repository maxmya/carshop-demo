# System Architecture Specification

## Reference Pointer
This project conforms strictly to the AI Agent Constitution defined in:
`/home/maxmya/Documents/constitution/AMENDMENTS.md`

---

## 1. High-Level Architecture
The system is built as a decoupled, multi-container enterprise application:
- **Backend Service**: Spring Boot 3.3.4 (Java 21 LTS), Spring Data JPA, Hibernate, and Spring Security 6 with stateless JWT authentication.
- **Frontend Application**: Angular 22 standalone components with Cairo Arabic typography, `dir="rtl"` layout, Egyptian Pound currency formatting (`EGP`), and zero-latency vector SVG assets.
- **Data Persistence**: PostgreSQL 17 Alpine with declarative schema versioning via Liquibase (7 master changesets).
- **Web Ingress**: Nginx Alpine serving Angular production bundles and reverse-proxying `/api` requests to Spring Boot.

---

## 2. Component Design & Boundaries

```mermaid
flowchart TD
    Client["Angular 22 SPA (Cairo Arabic / RTL)"]
    Nginx["Nginx Reverse Proxy (Port 80)"]
    API["Spring Boot 3.3.4 Backend (Port 8080)"]
    DB[("PostgreSQL 17 Database (Port 5433:5432)")]

    Client -->|"HTTP / REST"| Nginx
    Nginx -->|"/api requests"| API
    API -->|"HikariCP / JPA"| DB
```

---

## 3. Core Business Modules

1. **Authentication & Identity (`/api/auth`)**:
   - Customer registration and login with JWT issuance.
   - Admin bootstrap initialization.
   - Role-Based Access Control (`ROLE_CUSTOMER`, `ROLE_ADMIN`).

2. **Product Catalog & Inventory (`/api/products`)**:
   - Categorized automotive parts and engine oils.
   - Viscosity, package size, and OEM number tracking.
   - Real-time stock levels and low-stock alerts.

3. **Cash on Delivery (COD) Ordering (`/api/orders`)**:
   - Frictionless order placement without payment gateway dependencies.
   - Automatic physical inventory deduction on order creation.
   - Order fulfillment workflow (`PENDING` -> `CONFIRMED` -> `COMPLETED` -> `CANCELLED`).

4. **Customer Vehicle Garage (`/api/vehicles`)**:
   - Customer fleet registry (Make, Model, Year, Plate Number, Current Mileage).
   - Odometer tracking and maintenance association.

5. **Oil Service & Maintenance Schedules (`/api/maintenance`, `/api/oil-changes`, `/api/reminders`)**:
   - Periodic oil service logs with viscosity, filter replacement, and date tracking.
   - Dynamic next-service calculation (Default: +10,000 km or +180 days).
   - Automated reminder sweep generation.

6. **Shop Administration Console (`/api/admin`)**:
   - Dedicated 6-section operations workspace: Dashboard, Products & Pricing, Customers 360, Vehicles & Maintenance, Orders Inspector, Settings.
   - Complete data isolation and automatic in-memory cache purge on admin logout.

---

## 4. Verification & Quality Standards

- Minimum test coverage floor: 70% instruction coverage (JaCoCo).
- Current backend coverage: 76.06% (93 test cases passing).
- Current frontend test suite: 26 specs passing.
- Container builds: Unprivileged system users (`spring`, `nginx`).
