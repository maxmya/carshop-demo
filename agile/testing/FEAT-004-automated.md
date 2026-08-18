# Automated Testing Matrix: FEAT-004

## Test Suites
1. **Backend Tests (`backend/src/test/`)**:
   - `CustomerAdminControllerTest`: Verify `GET /api/users/customers` and `GET /api/users/customers/{id}/overview` security and payload.
   - `AdminVehicleAndMaintenanceTest`: Verify admin listing all vehicles and recording maintenance/oil changes for any customer.
   - `OrderServiceTest` & `OrderControllerTest`: Verify order status transitions.
2. **Frontend Tests (`frontend/src/app/`)**:
   - `AdminDashboardComponentTest`: Test rendering and tab switching across all 6 sections (Dashboard, Products, Customers, Vehicles, Orders, Settings).
   - `CustomerServiceTest`: Verify customer 360° overview retrieval.
