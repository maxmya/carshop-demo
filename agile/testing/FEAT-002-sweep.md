# Manual & Headless Test Sweep - FEAT-002

## Test Scenarios
1. **Portal Separation**:
   - Customer accesses `/` (Arabic storefront).
   - Admin accesses `/admin` (Secure admin dashboard).
   - Verify unauthenticated customer cannot access `/admin/*` or `/api/admin/*`.
2. **Arabic/RTL User Experience**:
   - Verify `dir="rtl"`, Cairo font, Arabic product titles, prices in `ج.م`, and Arabic validation errors.
3. **Cash on Delivery Checkout**:
   - Customer adds items to cart, enters phone & address, places order.
   - Verify order starts in `PENDING` state and appears in Customer's `/my-orders`.
   - Admin updates order to `CONFIRMED` -> `COMPLETED`.
4. **Customer Vehicle & Maintenance**:
   - Customer adds vehicle (`Toyota Corolla`).
   - Customer logs an oil change (`5W-30`, `80,000 km`).
   - System displays calculated next service (`90,000 km` or `+6 months`).
5. **No Seed Production Data**:
   - Verify database begins empty of fake products.
   - Initial admin can be booted via environment variables or initial bootstrap endpoint.
