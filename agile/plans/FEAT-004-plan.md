# Implementation Plan: FEAT-004 Admin Portal Strict Scope

## Architecture & Sub-tasks
1. **Backend Endpoints**:
   - `GET /api/users/customers`: Admin endpoint returning all registered customers with aggregate metrics (orders count, total spent, vehicles count, last order date).
   - `GET /api/users/customers/{id}/overview`: 360° overview of a specific customer (vehicles list, maintenance & oil change history, order history).
   - `GET /api/vehicles/admin/all`: List all customer vehicles registered in the system with their owner info and last maintenance status.
   - `POST /api/maintenance/admin/records` & `POST /api/maintenance/admin/oil-changes`: Admin service recording on behalf of any customer vehicle.
2. **Frontend Architecture & Navigation**:
   - Refactor `AdminDashboardComponent` into a standalone, sidebar/top-tab internal management console with 6 focused sections:
     1. `Dashboard` (Operational stats & quick alerts)
     2. `Products & Pricing` (Product table, active toggles, price editor, add/edit modal)
     3. `Customers` (Customer table + 360° detail drawer)
     4. `Vehicles & Maintenance` (All vehicles, upcoming/overdue schedules, service recorder)
     5. `Orders` (Orders lifecycle table & order detail inspector)
     6. `Settings` (Service intervals & reminder triggers)
   - When Admin is logged in, hide customer cart / customer garage actions and focus solely on the shop management workflow.
3. **Automated Testing & Coverage**:
   - Add unit and integration tests for customer overview and admin vehicle/maintenance endpoints.
   - Verify coverage floor >= 70%.
4. **Verification & Deployment**:
   - Test all 6 admin tabs, customer 360° drawer, and order status updates.
   - Build production bundles and deploy via Docker.
