# Automated Test Matrix - FEAT-002: Egyptian Auto Parts & Workshop MVP

## Test Coverage Strategy
- Target: strictly >= 70% first-party instruction code coverage via JaCoCo.
- Scope:
  1. `AuthServiceTest` & `AuthControllerTest`: customer register/login, admin login, initial admin bootstrapping.
  2. `ProductServiceTest` & `ProductControllerTest`: active catalog filtering, search by name/part number, admin product CRUD with oil specs.
  3. `OrderServiceTest` & `OrderControllerTest`: Cash on Delivery checkout, order state machine, customer isolation.
  4. `VehicleServiceTest` & `VehicleControllerTest`: customer vehicle CRUD, customer isolation security checks.
  5. `MaintenanceServiceTest` & `MaintenanceControllerTest`: oil change records, service interval calculation, maintenance schedules.
  6. `ReminderServiceTest`: scheduled background reminder job, approaching threshold detection, duplicate suppression.
  7. Frontend Vitest unit test suite covering standalone components and services.
