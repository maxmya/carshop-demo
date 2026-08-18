# FEAT-001: Car Shop E-Commerce Platform

## 1. Problem Statement
Build a simple, robust e-commerce application for an automotive car shop with Spring Boot backend and Angular frontend. The system requires distinct role capabilities:
- **Admin**: Create, read, update, and delete products (vehicles, auto parts, accessories) and manage inventory items.
- **Customer**: Browse catalog, filter and search products, view detailed vehicle/item specifications, and manage cart.

## 2. Scope
- Backend REST API built with Spring Boot 3 and Java 25.
- Secure role-based authorization (`ROLE_ADMIN`, `ROLE_CUSTOMER`) with JWT authentication and switchable demo accounts.
- In-memory H2 database with relational schema and pre-seeded automotive catalog.
- Angular frontend with standalone components, type-safe API services, and responsive UI design.
- Admin dashboard with product/item management forms and inventory controls.
- Customer storefront with catalog browsing, category filtering, search, and detail modal/views.
- First-party test suite achieving strictly >= 70% code coverage.
- CI/CD gate scripts and living documentation in `docs/`.

## 3. Explicit Non-Scope
- Real payment gateway processing (simulated checkout only).
- Third-party OAuth2 providers.

## 4. Acceptance Criteria
- [x] Admin can create, view, edit, and delete products and stock items via protected endpoints.
- [x] Customer can view all active products and inspect detailed item attributes.
- [x] Role enforcement strictly blocks unauthorized customer mutations on admin endpoints (403 Forbidden).
- [x] Angular UI renders responsive views for both Customer storefront and Admin management.
- [x] Backend test coverage strictly meets or exceeds 70% floor (Achieved: 78%).
- [x] Headless builds and tests pass cleanly without errors.

## 5. Status
- Completed and verified across backend and frontend test suites.
