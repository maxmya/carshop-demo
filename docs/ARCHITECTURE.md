# System Architecture & Technical Specification

## 1. Overview
The Apex Carshop E-Commerce Platform is a full-stack automotive commerce system engineered with **Spring Boot 3 (Java 25)** on the backend and **Angular 22** on the frontend. The platform implements strict role-based access control (RBAC) separating administrative inventory governance from customer catalog browsing and checkout.

## 2. Architectural Blueprint
```
+-------------------------------------------------------------+
|                      Angular Frontend                       |
|  +----------------------+      +-------------------------+  |
|  |   Customer Store     |      |   Admin Management      |  |
|  | - Catalog Grid       |      | - Inventory Table       |  |
|  | - Filter & Search    |      | - Stock Modifier        |  |
|  | - Detail View Modal  |      | - Add/Edit/Delete Forms |  |
|  | - Cart Drawer & Order|      | - KPI Metric Overview   |  |
|  +----------------------+      +-------------------------+  |
|                           |                                 |
|               Core Services & Interceptors                  |
|    [AuthService]  [ProductService]  [CartService] [JWT]     |
+---------------------------|---------------------------------+
                            | HTTP REST (JSON)
                            v
+-------------------------------------------------------------+
|                     Spring Boot Backend                     |
|  [SecurityFilterChain / JwtAuthFilter]                      |
|       |                                                     |
|  +----+------------------+------------------+               |
|  | AuthController        | ProductController| CategoryCtrl  |
|  +----+------------------+------------------+               |
|       |                         |                   |       |
|  [AuthService]           [ProductService]   [CategoryService|
|       |                         |                   |       |
|  [UserRepository]        [ProductRepository][CategoryRepo]  |
|       +-------------------------+-------------------+       |
|                                 |                           |
|                         [JPA / Hibernate]                   |
|                                 |                           |
|                    In-Memory H2 Database Engine             |
+-------------------------------------------------------------+
```

## 3. Security Architecture & RBAC
- **Authentication**: Stateless JWT (JSON Web Token) with HMAC-SHA256 signing.
- **Roles**:
  - `ROLE_ADMIN`: Authorized to invoke mutating endpoints (`POST /api/products`, `PUT /api/products/{id}`, `PATCH /api/products/{id}/stock`, `DELETE /api/products/{id}`, `POST /api/categories`).
  - `ROLE_CUSTOMER`: Authorized to browse products, filter, search, query categories, and inspect detail specifications.
- **Default Seed Accounts**:
  - Admin: `admin` / `admin123`
  - Customer: `customer` / `customer123`

## 4. Frontend Architecture
- **Standalone Angular Components**: Zero NgModules, reactive signal-based state.
- **Design Tokens**: Pure Vanilla CSS design tokens adhering to strict function-driven automotive design standards.
- **Cart Management**: Signal-backed cart store with local storage persistence and stock availability capping.
