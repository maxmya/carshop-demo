# Implementation Plan - FEAT-001: Car Shop E-Commerce Platform

## Architecture & Technology Decisions
- **Backend Architecture**: Layered architecture (Controllers, Services, Repositories, Domain Entities, DTOs, Security Filter).
  - Framework: Spring Boot 3.3.x / Java 17.
  - Data Access: Spring Data JPA + Hibernate + H2 database.
  - Security: Spring Security with JWT stateless authentication, PasswordEncoder (BCrypt), Role-based authorization (`ROLE_ADMIN`, `ROLE_CUSTOMER`).
  - Validation: Hibernate Validator / Jakarta Validation.
  - Testing: JUnit 5, Mockito, MockMvc, AssertJ with test coverage >= 70%.
- **Frontend Architecture**: Standalone Angular 18/19 components, modular service layer, signal/RxJS reactive state.
  - Design: Vanilla CSS design system using design tokens (automotive dark/slate & precision blue aesthetic, responsive grid, accessible contrasts, no forbidden clichés).
  - Views:
    - Navbar with Role Switcher & Auth state (Customer / Admin quick toggle + Login modal).
    - Customer Storefront: Catalog grid, category filters (Vehicles, Parts, Accessories), search bar, price range filter, product detail modal/view, cart drawer.
    - Admin Dashboard: Product inventory table, Add/Edit Product modal, stock/price batch modifier, delete confirmation.
  - Testing: Headless build verification and unit tests.

## File Breakdown
### Backend (`backend/`)
- `pom.xml`: Maven configuration (Spring Boot, JPA, Security, JWT, Validation, H2, JaCoCo).
- `src/main/java/com/carshop/ecommerce/`
  - `EcommerceApplication.java`
  - `config/`: `SecurityConfig.java`, `JwtUtils.java`, `JwtAuthFilter.java`, `CorsConfig.java`, `DataInitializer.java`
  - `controller/`: `AuthController.java`, `ProductController.java`, `CategoryController.java`
  - `dto/`: `AuthRequest.java`, `AuthResponse.java`, `ProductDto.java`, `CategoryDto.java`, `ApiResponse.java`
  - `entity/`: `User.java`, `Role.java`, `Product.java`, `Category.java`, `InventoryItem.java`
  - `exception/`: `ResourceNotFoundException.java`, `GlobalExceptionHandler.java`, `UnauthorizedException.java`
  - `repository/`: `UserRepository.java`, `ProductRepository.java`, `CategoryRepository.java`
  - `service/`: `AuthService.java`, `ProductService.java`, `CategoryService.java`
- `src/test/java/com/carshop/ecommerce/`
  - Unit & Integration tests for all controllers, services, security filters, and repositories.

### Frontend (`frontend/`)
- `package.json`, `angular.json`, `tsconfig.json`
- `src/app/`
  - `core/`: Models (`Product`, `Category`, `User`), Services (`AuthService`, `ProductService`, `CartService`), Guards/Interceptors (`JwtInterceptor`, `AdminGuard`)
  - `components/`:
    - `navbar/`: Top navigation, role toggle, cart badge
    - `customer-catalog/`: Product cards, filter sidebar, search bar, item details dialog
    - `admin-dashboard/`: Product table, CRUD dialog forms, stock modifier
    - `cart-drawer/`: Cart item summary, simulated checkout
  - `styles.css`: Complete design token system, typography, card grids, modals, buttons.

### Documentation & Tracking
- `docs/ARCHITECTURE.md`: Complete system architecture and data flows.
- `docs/API.md`: Comprehensive REST API endpoint definitions.
- `docs/PIPELINE.md`: 6 CI/CD gate definitions and local execution commands.

## Ordered Implementation Steps
1. Bootstrap Spring Boot project structure with complete Maven `pom.xml`.
2. Implement backend entities, repositories, and H2 database configurations.
3. Implement DTOs, mappers, exceptions, and business service layer.
4. Implement Spring Security, JWT token provider, authentication endpoints, and role guards.
5. Implement REST controllers for products, categories, and inventory.
6. Populate initial seed data with automotive inventory.
7. Author comprehensive backend unit and integration tests (ensuring >= 70% coverage floor).
8. Bootstrap Angular frontend application structure with TypeScript models and HTTP services.
9. Build customer catalog interface with search, filters, detail view, and cart drawer.
10. Build admin inventory management interface with Add/Edit/Delete product capabilities.
11. Build role switcher and authorization guards for seamless switching and role enforcement.
12. Verify frontend compilation and backend test execution in headless mode.
13. Complete documentation in `docs/` and verify all CI/CD gates.

## Rollback & Risk Mitigation
- Isolated Git branch `feature/FEAT-001-carshop-ecommerce` prevents changes to protected branches.
- In-memory H2 database eliminates external database dependencies and migration overhead.
