# REST API Specification - Apex Carshop Platform

Base URL: `http://localhost:8080/api`

## Authentication (`/api/auth`)

### 1. User Login
- **Endpoint**: `POST /api/auth/login`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "username": "admin",
    "password": "admin123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1Ni...",
      "type": "Bearer",
      "id": 1,
      "username": "admin",
      "email": "admin@carshop.io",
      "fullName": "Shop Administrator",
      "role": "ROLE_ADMIN"
    },
    "timestamp": "2026-08-18T13:00:00"
  }
  ```

### 2. User Registration
- **Endpoint**: `POST /api/auth/register`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "username": "alex",
    "email": "alex@test.com",
    "password": "password123",
    "fullName": "Alex Rivera",
    "role": "ROLE_CUSTOMER"
  }
  ```
- **Response (201 Created)**: Returns authentication token and user profile.

### 3. Current User Profile
- **Endpoint**: `GET /api/auth/me`
- **Access**: Authenticated (`ROLE_CUSTOMER` or `ROLE_ADMIN`)

---

## Products & Inventory (`/api/products`)

### 1. Get All Products
- **Endpoint**: `GET /api/products`
- **Access**: Public (Customer & Admin)

### 2. Get Product By ID
- **Endpoint**: `GET /api/products/{id}`
- **Access**: Public

### 3. Get Featured Products
- **Endpoint**: `GET /api/products/featured`
- **Access**: Public

### 4. Search Products
- **Endpoint**: `GET /api/products/search?q={query}`
- **Access**: Public

### 5. Get Products By Category
- **Endpoint**: `GET /api/products/category/{categoryId}`
- **Access**: Public

### 6. Create Product
- **Endpoint**: `POST /api/products`
- **Access**: `ROLE_ADMIN` only
- **Headers**: `Authorization: Bearer <ADMIN_JWT>`
- **Request Body**:
  ```json
  {
    "name": "Porsche 911 GT3 RS",
    "brand": "Porsche",
    "modelYear": 2024,
    "categoryId": 1,
    "price": 223800.00,
    "stockQuantity": 2,
    "sku": "CAR-P911-GT3RS",
    "description": "Naturally aspirated 4.0L flat-six",
    "imageUrl": "https://...",
    "featured": true,
    "specifications": "Engine: 4.0L | Power: 518 HP"
  }
  ```
- **Response (201 Created)**: Returns created product.

### 7. Update Product
- **Endpoint**: `PUT /api/products/{id}`
- **Access**: `ROLE_ADMIN` only

### 8. Update Product Stock
- **Endpoint**: `PATCH /api/products/{id}/stock`
- **Access**: `ROLE_ADMIN` only
- **Request Body**:
  ```json
  {
    "quantity": 10
  }
  ```

### 9. Delete Product
- **Endpoint**: `DELETE /api/products/{id}`
- **Access**: `ROLE_ADMIN` only

---

## Categories (`/api/categories`)

### 1. Get All Categories
- **Endpoint**: `GET /api/categories`
- **Access**: Public

### 2. Create Category
- **Endpoint**: `POST /api/categories`
- **Access**: `ROLE_ADMIN` only
