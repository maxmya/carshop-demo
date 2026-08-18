# REST API Reference - Egyptian Auto Parts & Workshop MVP

Base URL: `http://localhost:8080/api`

## 1. Authentication (`/api/auth`)
- `POST /api/auth/register` - Customer self-registration (name, Egyptian mobile, email, username, password).
- `POST /api/auth/login` - Authenticate username/password; returns JWT bearer token.
- `POST /api/auth/bootstrap-admin` - Provisions primary system administrator (allowed only when 0 admins exist).
- `GET /api/auth/has-admin` - Checks whether an admin account has been provisioned.
- `GET /api/auth/me` - Returns authenticated user profile.

## 2. Product Catalog (`/api/products` & `/api/admin/products`)
- `GET /api/products` - List all active parts & oils with stock and categorization.
- `GET /api/products/{id}` - Single product details.
- `GET /api/products/search?q={query}` - Filter active products by part number, OEM number, Arabic name, or English name.
- `GET /api/products/category/{categoryId}` - Filter products by category.
- `GET /api/products/featured` - List featured parts.
- `GET /api/products/oils` - List oil products with viscosity and package size.
- `GET /api/admin/products` - [Admin] Full catalog overview.
- `POST /api/products` - [Admin] Create product with part number, OEM number, and oil specs.
- `PUT /api/products/{id}` - [Admin] Update product specifications.
- `PATCH /api/products/{id}/stock` - [Admin] Adjust stock quantity.
- `PATCH /api/products/{id}/status` - [Admin] Toggle product visibility.
- `DELETE /api/products/{id}` - [Admin] Remove product from catalog.

## 3. Categories (`/api/categories` & `/api/admin/categories`)
- `GET /api/categories` - List active categories.
- `GET /api/categories/{id}` - Single category details.
- `GET /api/admin/categories` - [Admin] List all categories.
- `POST /api/categories` - [Admin] Create category.
- `PUT /api/categories/{id}` - [Admin] Update category.
- `DELETE /api/categories/{id}` - [Admin] Delete category.

## 4. Cash on Delivery Orders (`/api/orders` & `/api/admin/orders`)
- `POST /api/orders` - [Customer] Place order with Cash on Delivery (COD), decrementing physical stock.
- `GET /api/orders/my-orders` - [Customer] Customer order history.
- `GET /api/orders/{id}` - [Customer] Single customer order details.
- `GET /api/admin/orders` - [Admin] List all shop orders.
- `GET /api/admin/orders/{id}` - [Admin] Single order details.
- `PATCH /api/admin/orders/{id}/status` - [Admin] Progress status (`PENDING` -> `CONFIRMED` -> `COMPLETED` -> `CANCELLED`).

## 5. Vehicle Management (`/api/vehicles` & `/api/admin/vehicles`)
- `GET /api/vehicles` - [Customer] List customer's registered vehicles.
- `GET /api/vehicles/{id}` - [Customer] Single vehicle details.
- `POST /api/vehicles` - [Customer] Register new vehicle (Make, Model, Year, Current Mileage, Plate Number, Nickname).
- `PUT /api/vehicles/{id}` - [Customer] Update vehicle details & mileage.
- `DELETE /api/vehicles/{id}` - [Customer] Delete vehicle.
- `GET /api/admin/vehicles` - [Admin] View all registered customer vehicles.

## 6. Oil Changes & Maintenance Tracking (`/api/maintenance` & `/api/oil-changes` & `/api/reminders`)
- `GET /api/maintenance/service-types` - List active maintenance service types.
- `GET /api/admin/maintenance/service-types` - [Admin] List all service types.
- `POST /api/admin/maintenance/service-types` - [Admin] Create service type with default interval days & mileage.
- `PUT /api/admin/maintenance/service-types/{id}` - [Admin] Update service type.
- `GET /api/oil-changes/my-records` - [Customer] Customer oil change history with next recommended targets.
- `POST /api/oil-changes/records` - [Customer] Log oil change (Brand, Viscosity, Mileage, Date, Filter Replaced).
- `GET /api/maintenance/my-records` - [Customer] Customer maintenance history.
- `POST /api/maintenance/records` - [Customer] Log maintenance service.
- `GET /api/reminders/my-reminders` - [Customer] In-app maintenance & oil change reminders.
- `POST /api/admin/reminders/trigger` - [Admin] Manually trigger background reminder sweep.
