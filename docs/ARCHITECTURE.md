# System Architecture - Egyptian Auto Parts & Workshop MVP

## Reference Pointer
This project conforms strictly to the AI Agent Constitution defined in:
`/home/maxmya/Documents/constitution/AMENDMENTS.md`

## 1. High-Level Architecture
The system is built as a production-grade decoupled web application:
- **Backend**: Spring Boot 3.3.4 running on Java 25 (with Java 21 compilation targets), Spring Data JPA, Hibernate, and Spring Security 6 with stateless JWT authentication.
- **Frontend**: Angular 22 standalone components with Cairo Arabic typography, `dir="rtl"` layout, Egyptian Pound currency formatting (`ج.م`), and zero-latency local vector SVG illustrations.
- **Data Store**: In-memory H2 database with clean slate policy (zero fake demo data; initial admin setup via environment variables or initial bootstrap flow).

## 2. Business Workflows
1. **Customer Catalog**:
   - Filter by categories (Oils, Brakes, Filters, Suspension, Electrical).
   - Filter by oil viscosity (0W-20, 5W-30, 5W-40, 10W-40, 15W-40, 20W-50).
   - Real-time search across Part Numbers, OEM Numbers, Arabic and English names.
2. **Cash on Delivery Checkout**:
   - Direct checkout without payment gateways.
   - Requires Egyptian mobile number and delivery address.
   - Generates sequential Egyptian order identifiers (e.g. `EG-260818-XXX`).
   - Decrements warehouse physical stock upon order placement.
3. **Vehicle & Maintenance Tracker**:
   - Customer adds vehicle profile with current mileage.
   - Customer or Admin logs oil changes with brand, viscosity, filter replaced flag.
   - System calculates next change target (+10,000 km or +180 days).
   - Scheduled reminder sweep flags upcoming services without duplicate spamming.
4. **Administration & Inventory Console**:
   - Dedicated `/admin` workspace.
   - Comprehensive KPIs (Total Products, Stock Units, Valuation in EGP, Pending Orders).
   - Product CRUD with oil specifications and stock adjuster.
   - Order progression workflow (`PENDING` -> `CONFIRMED` -> `COMPLETED` -> `CANCELLED`).
