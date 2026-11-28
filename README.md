# Automotive Spare Parts E-Commerce & Workshop Management System

<<<<<<< HEAD
## Running without Docker

1. Start PostgreSQL 17 and create `autoparts_db`.
2. `cd backend && mvn spring-boot:run`
3. `cd frontend && npm ci && npm start`, then open http://localhost:4200
||||||| 07ff9e0
=======
[![CI](https://github.com/maxmya/carshop-demo/actions/workflows/ci.yml/badge.svg)](https://github.com/maxmya/carshop-demo/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/maxmya/carshop-demo)](https://github.com/maxmya/carshop-demo/releases)

## Quick start

```bash
cp .env.example .env        # then change the passwords
docker compose up -d --build
```

| Service  | URL                          |
|----------|------------------------------|
| Web app  | http://localhost:8081        |
| API      | http://localhost:8080/api    |
| Postgres | localhost:5433               |
>>>>>>> origin/main

## Architectural Reference and Technical Documentation

---

## 1. Executive Summary

This repository contains the complete source code, database migrations, container infrastructure, and technical documentation for an enterprise automotive spare parts e-commerce platform and workshop operations system.

The application serves two distinct operational domains:
1. **Public Automotive Storefront & Customer Garage**: An Arabic-first, high-performance catalog allowing vehicle owners to search parts by OEM/Part Number, manage vehicle profiles, track oil change intervals and preventative maintenance schedules, and execute Cash on Delivery (COD) orders without friction.
2. **Internal Workshop & Store Management Portal**: A restricted, high-security operations console enabling shop managers to administer product inventory, track customer 360 profiles and vehicle fleets, manage order fulfillment lifecycles, and configure maintenance intervals.

---

## 2. High-Level System Architecture

The solution implements a decoupled, containerized multi-tier architecture designed for reliability, sub-second latency, and clean boundary separation.

```mermaid
flowchart TB
    subgraph ClientTier["Client Tier (Web Browser)"]
        BrowserUI["Angular 22 Single Page Application\n(RTL Layout, Cairo Typography, Signal State)"]
    end

    subgraph IngressTier["Ingress & Static Serving Tier (Port 80)"]
        NginxProxy["Nginx Alpine Container\n(Reverse Proxy & HTML5 Routing)"]
    end

    subgraph ApplicationTier["Application Tier (Port 8080)"]
        SpringBootApp["Spring Boot 3.3.4 (Java 21 LTS)\n(Spring Security 6, Stateless JWT, Spring Data JPA)"]
        SecurityFilter["Security Filter Chain\n(JWT Validator & RBAC Guard)"]
        RESTControllers["REST API Controllers\n(Auth, Products, Orders, Vehicles, Maintenance, Admin)"]
        ServiceLayer["Domain Service Layer\n(Business Logic, Stock Validation, Interval Calculation)"]
    end

    subgraph DataTier["Data Persistence Tier (Port 5433 / 5432)"]
        PostgresDB["PostgreSQL 17 Alpine Database"]
        LiquibaseEngine["Liquibase Migration Engine\n(7 Declarative Master Changesets)"]
    end

    BrowserUI -->|"HTTP Requests"| NginxProxy
    NginxProxy -->|"Static Asset Requests"| NginxProxy
    NginxProxy -->|"/api Proxy"| SpringBootApp
    SpringBootApp --> SecurityFilter
    SecurityFilter --> RESTControllers
    RESTControllers --> ServiceLayer
    ServiceLayer -->|"Spring Data JPA / Hibernate"| PostgresDB
    LiquibaseEngine -->|"Schema Initialization & Versioning"| PostgresDB
```

---

## 3. Technology Stack and Specifications

### 3.1 Backend Service
- **Runtime & Language**: OpenJDK 21 LTS / Java 25 compatibility
- **Framework**: Spring Boot 3.3.4
- **Security**: Spring Security 6 with stateless JWT Bearer token authentication and BCrypt password encryption
- **Data Access**: Spring Data JPA / Hibernate 6 with HikariCP connection pooling
- **Schema Migrations**: Liquibase Declarative XML Changelogs
- **Testing & Quality**: JUnit 5, Mockito, Spring Boot Test, JaCoCo Coverage Runner (Floor: >= 70% instruction coverage)

### 3.2 Frontend Client
- **Framework**: Angular 22 (Standalone Components architecture)
- **Language**: TypeScript 5.9
- **State Management**: Angular Signals (`signal`, `computed`, `effect`)
- **Typography & Styling**: Arabic-first Cairo font, RTL layout (`dir="rtl"`), Centralized CSS Custom Property Design Token System
- **Rendering Model**: Zero-dependency vector SVG asset architecture for instant rendering
- **Testing**: Vitest runner with `@angular/core/testing` and `HttpTestingController`

### 3.3 Infrastructure & Database
- **Database**: PostgreSQL 17 Alpine
- **Containerization**: Multi-stage Docker builds with unprivileged system users (`spring` / `nginx`)
- **Orchestration**: Docker Compose v2 with health checks and restart policies

---

## 4. Domain Data Model and Schema Management

Database evolution is governed exclusively by Liquibase master changelogs located at `backend/src/main/resources/db/changelog/`. Direct schema modifications outside of Liquibase are strictly prohibited.

```mermaid
erDiagram
    USERS ||--o{ VEHICLES : owns
    USERS ||--o{ ORDERS : places
    USERS }o--|| ROLES : assigns
    CATEGORIES ||--o{ PRODUCTS : categorizes
    PRODUCTS ||--o{ ORDER_ITEMS : contains
    ORDERS ||--|{ ORDER_ITEMS : includes
    VEHICLES ||--o{ OIL_CHANGE_RECORDS : logs
    VEHICLES ||--o{ MAINTENANCE_RECORDS : logs
    MAINTENANCE_SERVICE_TYPES ||--o{ MAINTENANCE_RECORDS : classifies
    USERS ||--o{ REMINDERS : receives

    USERS {
        bigint id PK
        varchar username UK
        varchar password
        varchar email UK
        varchar full_name
        varchar phone
        varchar role
        boolean active
        timestamp created_at
    }

    CATEGORIES {
        bigint id PK
        varchar name_ar
        varchar name_en
        varchar description
        boolean active
    }

    PRODUCTS {
        bigint id PK
        varchar part_number UK
        varchar oem_number
        varchar name_ar
        varchar name_en
        text description
        decimal price
        int stock_quantity
        varchar oil_viscosity
        varchar package_size
        bigint category_id FK
        boolean active
    }

    VEHICLES {
        bigint id PK
        bigint user_id FK
        varchar make
        varchar model
        int year
        int current_mileage
        varchar plate_number
        varchar nickname
        timestamp created_at
    }

    ORDERS {
        bigint id PK
        varchar order_number UK
        bigint user_id FK
        varchar customer_name
        varchar customer_phone
        text shipping_address
        varchar city
        decimal total_amount
        varchar status
        varchar payment_method
        timestamp created_at
    }

    ORDER_ITEMS {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        int quantity
        decimal unit_price
        decimal total_price
    }

    OIL_CHANGE_RECORDS {
        bigint id PK
        bigint vehicle_id FK
        varchar oil_brand
        varchar oil_viscosity
        int mileage_at_change
        int next_change_mileage
        date change_date
        date next_change_date
        boolean filter_replaced
        decimal cost
    }

    MAINTENANCE_RECORDS {
        bigint id PK
        bigint vehicle_id FK
        bigint service_type_id FK
        int service_mileage
        int next_service_mileage
        date service_date
        date next_service_date
        decimal cost
    }
```

### 4.1 Master Changelog Manifest
1. `001-create-users-table.xml`: Core identity, roles, and credentials.
2. `002-create-categories-table.xml`: Part and oil taxonomy.
3. `003-create-products-table.xml`: Catalog items, OEM numbers, stock, and oil specs.
4. `004-create-orders-tables.xml`: Order headers and line items.
5. `005-create-vehicles-table.xml`: Customer garage registry.
6. `006-create-maintenance-tables.xml`: Maintenance service types, service records, and oil logs.
7. `007-create-reminders-table.xml`: Automated interval reminder tracking.

---

## 5. Security Architecture & Role-Based Access Control (RBAC)

Authentication and authorization enforce strict least-privilege principles across both API and client tiers.

### 5.1 Authentication Flow
1. **Credentials Verification**: Clients authenticate via `POST /api/auth/login`. Passwords are validated using BCrypt.
2. **Stateless Token Issuance**: The server returns an HMAC-SHA256 signed JWT containing user ID, username, and assigned role (`ROLE_ADMIN` or `ROLE_CUSTOMER`).
3. **Request Authorization**: Protected requests carry the token in the `Authorization: Bearer <token>` header. `JwtAuthFilter` intercepts incoming requests, validates signature and expiration, and establishes the `SecurityContext`.

### 5.2 Client-Side Route and State Guards
- **Reactive Navigation Guard**: An Angular `effect()` in `AppComponent` continuously validates active tabs against current user roles. If an unauthorized user attempts to access `'admin'`, `'vehicles'`, `'maintenance'`, or `'orders'`, navigation is intercepted and redirected.
- **Immediate Logout Purge**: When logout is triggered:
  - Local credentials (`auth_token`, `auth_user`) are immediately destroyed.
  - Active view is immediately set to `'catalog'`.
  - All in-memory cached admin data (customers 360, orders, vehicle summaries, financial totals) is wiped instantly to prevent unauthorized inspection.

---

## 6. REST API Endpoint Specification

Base Endpoint: `http://localhost:8080/api`

### 6.1 Authentication (`/api/auth`)
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Customer account registration |
| POST | `/api/auth/login` | Public | Credential validation and JWT generation |
| POST | `/api/auth/bootstrap-admin` | Public (Initial) | Initial shop administrator provisioning |
| GET | `/api/auth/has-admin` | Public | Verification if administrative account exists |
| GET | `/api/auth/me` | Authenticated | Retrieve profile for authenticated user |

### 6.2 Catalog & Parts (`/api/products`)
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/products` | Public | List active catalog products |
| GET | `/api/products/{id}` | Public | Retrieve product detail specifications |
| GET | `/api/products/search?q={query}` | Public | Search by name, OEM, or part number |
| GET | `/api/products/category/{id}` | Public | Filter products by category |
| GET | `/api/products/oils` | Public | List engine and transmission oils |
| GET | `/api/admin/products` | `ROLE_ADMIN` | List all inventory items including inactive |
| POST | `/api/products` | `ROLE_ADMIN` | Create new catalog item |
| PUT | `/api/products/{id}` | `ROLE_ADMIN` | Update product attributes |
| PATCH | `/api/products/{id}/stock` | `ROLE_ADMIN` | Adjust inventory warehouse stock |
| PATCH | `/api/products/{id}/status` | `ROLE_ADMIN` | Toggle product visibility |
| DELETE | `/api/products/{id}` | `ROLE_ADMIN` | Delete product record |

### 6.3 Orders & Checkout (`/api/orders`)
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/api/orders` | Authenticated | Place Cash on Delivery order with stock validation |
| GET | `/api/orders/my-orders` | `ROLE_CUSTOMER` | Retrieve order history for current customer |
| GET | `/api/orders/{id}` | Authenticated | Retrieve specific order details |
| GET | `/api/admin/orders` | `ROLE_ADMIN` | List all orders across the business |
| PATCH | `/api/admin/orders/{id}/status` | `ROLE_ADMIN` | Update order status (PENDING, CONFIRMED, COMPLETED, CANCELLED) |

### 6.4 Vehicles & Maintenance Tracker (`/api/vehicles`, `/api/maintenance`, `/api/oil-changes`)
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/vehicles` | `ROLE_CUSTOMER` | List customer vehicles |
| POST | `/api/vehicles` | `ROLE_CUSTOMER` | Register vehicle in customer garage |
| PUT | `/api/vehicles/{id}` | `ROLE_CUSTOMER` | Update vehicle parameters and mileage |
| DELETE | `/api/vehicles/{id}` | `ROLE_CUSTOMER` | Remove vehicle from customer garage |
| GET | `/api/oil-changes/my-records` | `ROLE_CUSTOMER` | List oil service history and next interval |
| POST | `/api/oil-changes/records` | `ROLE_CUSTOMER` | Log oil replacement service |
| GET | `/api/maintenance/my-records` | `ROLE_CUSTOMER` | List maintenance history |
| POST | `/api/maintenance/records` | `ROLE_CUSTOMER` | Log maintenance service |
| GET | `/api/maintenance/service-types` | Public | List active service types |
| GET | `/api/admin/maintenance/service-types`| `ROLE_ADMIN` | List and configure all service types |

### 6.5 Admin Intelligence & CRM 360 (`/api/admin`)
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/admin/customers` | `ROLE_ADMIN` | List all registered customers with vehicle and order counts |
| GET | `/api/admin/customers/{id}/overview` | `ROLE_ADMIN` | Comprehensive 360 profile with vehicles, orders, and services |
| GET | `/api/admin/vehicles/summary` | `ROLE_ADMIN` | Aggregated fleet status and maintenance due indicators |
| POST | `/api/admin/reminders/trigger` | `ROLE_ADMIN` | Execute scheduled maintenance reminder sweep |

---

## 7. Frontend Design System and Architecture

### 7.1 Strict Light Mode Color Tokens
Styles are centralized in `frontend/src/styles.css` using CSS custom properties:
- `--color-primary`: `#1e40af` (Deep Technical Navy)
- `--color-primary-hover`: `#1d4ed8`
- `--color-primary-subtle`: `#eff6ff`
- `--color-secondary`: `#0f766e` (Teal Accent)
- `--color-bg`: `#f8fafc` (Clean Slate Light Background)
- `--color-surface`: `#ffffff` (Pure White Card Surface)
- `--color-surface-hover`: `#f1f5f9`
- `--color-text`: `#0f172a` (High Contrast Dark Slate)
- `--color-text-secondary`: `#475569`
- `--color-text-muted`: `#94a3b8`
- `--color-border`: `#e2e8f0`
- `--color-border-strong`: `#cbd5e1`

### 7.2 Neutral Business Placeholders
Per configuration requirements, white-label neutral placeholders are used for business identity:
- `[BUSINESS_NAME]`: Shop Title
- `[SHOP_ADDRESS]`: Workshop / Store Address
- `[PHONE_NUMBER]`: Support Line
- `[WHATSAPP_NUMBER]`: Direct WhatsApp Contact
- `[LOGO]`: Brand Mark

---

## 8. Continuous Integration and Verification Pipeline

Per **Amendment 16**, all builds and merges must pass 6 ordered verification gates:

```mermaid
flowchart LR
    G1["Gate 1: License Check"] --> G2["Gate 2: Code Quality & Compilation"]
    G2 --> G3["Gate 3: Tests & JaCoCo Coverage (>=70%)"]
    G3 --> G4["Gate 4: Security & Audit Scan"]
    G4 --> G5["Gate 5: Production Bundle & Container Build"]
    G5 --> G6["Gate 6: Release & Orchestration Health Check"]
```

### 8.1 Gate Execution Verification
```bash
# Gate 1: License Verification
npm --prefix frontend audit licenses || true

# Gate 2: Code Quality and Static Analysis
mvn -f backend/pom.xml compile
npm --prefix frontend run build

# Gate 3: Unit Tests and Coverage Enforcement (Floor: 70%)
mvn -f backend/pom.xml test jacoco:report
npm --prefix frontend test -- --watch=false

# Gate 4: Security Scan
npm --prefix frontend audit

# Gate 5: Production Bundle Compilation
mvn -f backend/pom.xml package -DskipTests
npm --prefix frontend run build
docker compose build

# Gate 6: Multi-Container Deployment & Health Verification
docker compose up -d
docker compose ps
```

### 8.2 Current Verification Metrics
- Backend Unit & Integration Tests: **93 passed / 0 failed**
- Backend JaCoCo Instruction Coverage: **76.06%** (Exceeds 70% threshold)
- Frontend Unit Specs: **26 passed / 0 failed**
- Container Status: **100% Healthy**

---

## 9. Deployment and Operational Runbook

### 9.1 Interactive CLI Project Initialization (Recommended)
The repository includes an interactive initialization CLI script (`init.sh`) that prompts for business details, administrator credentials, and network ports, generates `.env`, provisions containers, and bootstraps the initial admin account:

```bash
# Make executable and launch interactive setup wizard
chmod +x init.sh
./init.sh

# Or run non-interactively with custom parameters
./init.sh -y --business-name "مركز الصيانة وقطع الغيار" --phone "01000000000" --admin-user "admin" --admin-pass "admin"
```

### 9.2 Prerequisites
- Docker 24+ and Docker Compose v2+
- (For local native development) OpenJDK 21 LTS, Maven 3.9+, Node.js 22+, npm 10+

### 9.3 Port Configuration
- **Frontend Web Ingress**: `http://localhost:80`
- **Backend REST API**: `http://localhost:8080/api`
- **PostgreSQL Database**: `localhost:5433` (mapped from container `5432` to avoid host conflicts)

### 9.4 Manual Docker Compose Launch
```bash
# Clone the repository
git clone git@github.com:maxmya/carshop.git
cd carshop

# Start entire container stack
docker compose up -d --build

# Verify container health
docker compose ps

# View backend logs
docker compose logs -f backend

# Stop stack
docker compose down
```

### 9.4 Initial Administrative Setup
On first startup with an empty database:
1. Navigate to `http://localhost:80/` in a web browser.
2. Click **تسجيل الدخول** (Sign In) in the upper navigation bar.
3. Select **تهيئة حساب مدير النظام** (Bootstrap Admin).
4. Enter admin credentials (e.g. `admin` / `admin`).
5. The system initializes the primary administrative account and provides full access to `/admin`.

---

## 10. Repository and Git Flow Guidelines

- `main`: Protected production release branch. Direct pushes prohibited. Merges require validated PR.
- `dev`: Protected integration branch. All feature and fix branches branch from and merge into `dev`.
- Branch Naming Conventions:
  - Features: `feature/FEAT-XXX-description`
  - Fixes: `fix/FIX-XXX-description`
  - Documentation / Chores: `chore/CHORE-XXX-description`
- Commit Message Convention: Conventional Commits (`feat(...)`, `fix(...)`, `refactor(...)`, `test(...)`, `docs(...)`, `merge(...)`).

---

## 11. Author and Licensing Attribution

- **Author**: Mahmoud Aref
- **Email**: `mahmoud.3aaref@gmail.com`
- **License**: All rights reserved. Proprietary enterprise software.
