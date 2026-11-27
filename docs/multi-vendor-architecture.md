# Multi-vendor architecture

This is the shared contract for the multi-vendor feature. Vendors get accounts on the carshop
and sell their own products next to the house store. TASK-0001 adds the data model and
repositories. The endpoints below are a **plan** for the later tasks (T2–T6). Agents working
on those tasks should implement them as written here, or update this file in the same change.

## 1. Concepts

| Term | Meaning |
|------|---------|
| House store | The shop operator. Products and order items with `vendor_id IS NULL` belong to it, which covers every row created before multi-vendor existed. The admin manages it. |
| Vendor | A third-party seller. A vendor has exactly one `User` login with `ROLE_VENDOR` and exactly one `Vendor` store profile. |
| Vendor status | `PENDING` → `APPROVED` → `SUSPENDED`, and back to `APPROVED`. Only `APPROVED` vendors can sell. |
| Fulfillment status | Status of each order item (`OrderItem`). Each vendor works through its own items of a mixed-vendor order. |

## 2. Data model

### 2.1 Roles (`entity/Role.java`)

`ROLE_CUSTOMER`, `ROLE_ADMIN`, `ROLE_VENDOR`. These are stored in `users.role VARCHAR(20)`, and
`ROLE_VENDOR` (11 characters) fits, so no schema change is needed. Spring Security checks use
`hasRole('VENDOR')`.

### 2.2 `Vendor` (`entity/Vendor.java`, table `vendors`)

| Field | Column | Type / constraints |
|-------|--------|--------------------|
| id | id | BIGINT PK, identity |
| user | user_id | FK → users(id), NOT NULL, UNIQUE (`uk_vendors_user`). One-to-one, eager, `@JsonIgnore` |
| storeName | store_name | VARCHAR(255) NOT NULL |
| storeNameAr | store_name_ar | VARCHAR(255) |
| slug | slug | VARCHAR(255) NOT NULL UNIQUE (`uk_vendors_slug`). URL-safe and lowercase |
| description | description | VARCHAR(2000) |
| phone | phone | VARCHAR(30) |
| logoUrl | logo_url | VARCHAR(1000) |
| status | status | VARCHAR(20) NOT NULL, default `PENDING` (`VendorStatus`, stored as a string). Indexed |
| createdAt / updatedAt | created_at / updated_at | TIMESTAMP. `updatedAt` is refreshed in `@PreUpdate` |

### 2.3 `Product` changes

- `vendor` (`@ManyToOne(EAGER)`, `vendor_id` → vendors(id), **nullable**, index `idx_products_vendor`).
- `null` means a house-store product.

### 2.4 `OrderItem` changes

- `vendor` (`@ManyToOne(EAGER)`, `vendor_id` → vendors(id), **nullable**, index `idx_order_items_vendor`).
  This is a **snapshot** of `product.vendor` taken at checkout. If the product later moves or is
  deleted, the vendor that owns the line does not change.
- `fulfillmentStatus` (`ItemFulfillmentStatus`, `fulfillment_status VARCHAR(20) NOT NULL DEFAULT 'PENDING'`):
  `PENDING → CONFIRMED → SHIPPED → DELIVERED`, and `CANCELLED` is reachable from any state before
  `DELIVERED`.
- The existing 6-argument constructor is unchanged. Set the vendor through `setVendor(...)`.

### 2.5 Order-level status

`Order.status` (`OrderStatus`: PENDING, CONFIRMED, COMPLETED, CANCELLED) stays the source of truth
for customers. Planned rule (T4): when every item of an order is `DELIVERED`/`CANCELLED`, the
service may roll the order up to `COMPLETED`, or to `CANCELLED` if every item is cancelled. The
admin can still override it through the existing `PATCH /api/admin/orders/{id}/status`.

### 2.6 Migration

`db/changelog/changes/008-create-vendors-and-ownership.xml` (changeset `008-create-vendors-and-ownership`),
included from `db.changelog-master.xml`. It changes only things that existing data can take: a new
table, nullable FKs, and a NOT NULL column that has a default.

### 2.7 Repositories

- `VendorRepository`: `findByUserId`, `findByUserUsername`, `findBySlug`, `existsBySlug`,
  `findByStatus`, `findAllByOrderByCreatedAtDesc`.
- `ProductRepository`: `findByVendorIdOrderByCreatedAtDesc`, `findByIdAndVendorId`,
  `findByVendorIdAndIsActiveTrue`, `countByVendorId`.
- `OrderRepository`: `findOrdersContainingVendorItems(vendorId)` returns distinct orders, newest
  first. `findByIdContainingVendorItems(orderId, vendorId)` is used for vendor order detail and
  for ownership checks.

## 3. Rules every task must keep

1. **Ownership comes from the token, never from the request.** Vendor endpoints resolve the vendor
   with `VendorRepository.findByUserUsername(authentication.getName())`. A `vendorId` sent in a
   request body or path is never trusted on `/api/vendor/**`.
2. **Only APPROVED vendors can sell.** A vendor that is `PENDING` or `SUSPENDED` can log in, see
   and edit its profile, and list its products and orders. It cannot create or activate products
   or change fulfillment, and those calls return 403. The public catalog hides products of
   vendors that are not `APPROVED`.
3. **Vendors see only their own items.** In vendor order views, `items` holds only that vendor's
   lines, and `vendorSubtotal` is the sum of those lines. Customer contact and delivery details
   stay visible because the vendor needs them to ship.
4. **Do not expose `User`.** DTOs carry `vendorId`, `vendorName` and `vendorSlug` only.
5. **Stock is decremented at checkout, as it is today.** Cancelling an item (T4) puts its quantity
   back into stock.
6. All responses use the existing `ApiResponse<T>` envelope (`success`, `message`, `data`, `timestamp`).

## 4. Planned API contract

### DTOs (to add in `dto/`)

```text
VendorDto            { id, userId, username, storeName, storeNameAr, slug, description, phone,
                       logoUrl, status, productCount, createdAt }
PublicVendorDto      { id, storeName, storeNameAr, slug, description, logoUrl }
VendorRegisterRequest{ username, email, password, fullName, phone,          // user part
                       storeName, storeNameAr, description, logoUrl }       // store part
VendorProfileRequest { storeName, storeNameAr, description, phone, logoUrl }
ProductDto           + vendorId, vendorName, vendorSlug          (null = house store)
OrderDto.OrderItemDto+ vendorId, vendorName, fulfillmentStatus
VendorOrderDto       = OrderDto fields, with items limited to the vendor + vendorSubtotal
```

The slug is generated by the server from `storeName` (lowercase, non-alphanumeric characters become
`-`, made unique with a `-2`, `-3` suffix through `existsBySlug`). Clients never send it.

### T2: Vendor accounts and auth

| Method | Path | Auth | Body → Response |
|--------|------|------|-----------------|
| POST | `/api/auth/register-vendor` | public | `VendorRegisterRequest` → `AuthResponse` (201). Creates a `User(ROLE_VENDOR)` and a `Vendor(PENDING)` in one transaction |
| GET | `/api/vendor/me` | VENDOR | → `VendorDto` |
| PUT | `/api/vendor/me` | VENDOR | `VendorProfileRequest` → `VendorDto` |

`POST /api/auth/register` must keep refusing self-assigned `ROLE_ADMIN`. It must also refuse
`ROLE_VENDOR`, because vendors sign up only through `register-vendor`. `GET /api/auth/me` and
`AuthResponse` gain an optional `vendorStatus` so the frontend can route vendors to their dashboard.

### T3: Vendor product management

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| GET | `/api/vendor/products` | VENDOR | All of the vendor's products, active and inactive, newest first |
| GET | `/api/vendor/products/{id}` | VENDOR | 404 if the product is not this vendor's |
| POST | `/api/vendor/products` | VENDOR (APPROVED) | `ProductRequest` → `ProductDto` (201). `vendor` is set from the token |
| PUT | `/api/vendor/products/{id}` | VENDOR (APPROVED) | `ProductRequest`. Vendors cannot set `featured` |
| PATCH | `/api/vendor/products/{id}/stock` | VENDOR (APPROVED) | `{ "quantity": n }` |
| PATCH | `/api/vendor/products/{id}/status` | VENDOR (APPROVED) | `{ "isActive": bool }` |
| DELETE | `/api/vendor/products/{id}` | VENDOR | Soft delete (`isActive=false`) |

Existing admin product endpoints keep working on every product. An admin-created product has
`vendor = null`.

### T4: Checkout split and vendor fulfillment

Checkout (`POST /api/orders`) stays a single order for the customer. For each line,
`orderItem.vendor = product.vendor` and `fulfillmentStatus = PENDING`. Checkout rejects products
whose vendor is not `APPROVED`.

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| GET | `/api/vendor/orders` | VENDOR | `List<VendorOrderDto>` via `findOrdersContainingVendorItems` |
| GET | `/api/vendor/orders/{id}` | VENDOR | `VendorOrderDto`. 404 if the order has no items from this vendor |
| PATCH | `/api/vendor/orders/{orderId}/items/{itemId}/status` | VENDOR (APPROVED) | `{ "status": "CONFIRMED" }`. Only the vendor's own items, and only forward transitions as in §2.4 |
| PATCH | `/api/admin/orders/{orderId}/items/{itemId}/status` | ADMIN | The same transition for any item, including house-store items |

### T5: Admin vendor management

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| GET | `/api/admin/vendors?status=PENDING` | ADMIN | `List<VendorDto>`. `status` is optional |
| GET | `/api/admin/vendors/{id}` | ADMIN | `VendorDto` |
| PATCH | `/api/admin/vendors/{id}/status` | ADMIN | `{ "status": "APPROVED" \| "SUSPENDED" \| "PENDING" }` → `VendorDto` |
| GET | `/api/admin/vendors/{id}/products` | ADMIN | `List<ProductDto>` |

Suspending a vendor does not delete or deactivate its products. They are hidden by the public
catalog filter (rule 2).

### T6: Public storefront and frontend

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| GET | `/api/vendors` | public | `List<PublicVendorDto>`, APPROVED only |
| GET | `/api/vendors/{slug}` | public | `PublicVendorDto`. 404 unless APPROVED |
| GET | `/api/vendors/{slug}/products` | public | Active products of that vendor |
| GET | `/api/products?vendorId=` | public | Optional filter on the existing catalog endpoint |

Frontend: a vendor sign-up page, a vendor dashboard (profile, products, orders with per-item
status), an admin vendors page, a "Sold by" label on product cards and pages, and a store page
at `/store/{slug}`.

## 5. Out of scope (for now)

Payouts and commissions, vendor reviews, per-vendor shipping fees, and multiple users per vendor.
