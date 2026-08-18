# Implementation Plan: FEAT-005 Strict UI Theme & Light Mode Correction

## Architecture & Sub-tasks
1. **Design Tokens Refactor (`frontend/src/styles.css`)**:
   - Establish clean Light Mode as `:root` default with professional palette:
     - `--color-primary: #1e40af` (Trustworthy Navy)
     - `--color-secondary: #0f766e` (Teal)
     - `--color-bg: #f8fafc` (Light Slate background)
     - `--color-surface: #ffffff` (Pure white cards/containers)
     - `--color-surface-hover: #f1f5f9` (Light hover state)
     - `--color-text: #0f172a` (Deep Slate text)
     - `--color-text-secondary: #334155`
     - `--color-text-muted: #64748b`
     - `--color-border: #e2e8f0`
     - Semantic status colors for success, warning, error.
   - Retain dark mode under `[data-theme="dark"]` for full themeability.
2. **Refactor All Component Styles**:
   - `navbar.component.ts`: White header, subtle border, clear navigation tabs, clean cart badge.
   - `customer-catalog.component.ts`: White product cards, clean price tag in EGP, clear CTA buttons.
   - `customer-vehicles.component.ts`: Clean garage cards, vehicle badge, mileage indicators.
   - `customer-maintenance.component.ts`: Clean maintenance logs and service cards.
   - `customer-orders.component.ts`: Clean order history cards and status pills.
   - `cart-drawer.component.ts`: White slide-over drawer, clean form inputs, clear COD checkout.
   - `auth-modal.component.ts`: Crisp white modal dialog, clean form fields.
   - `product-detail-modal.component.ts`: Clean details modal.
   - `admin-dashboard.component.ts`: Clean data tables with alternating subtle hover, white cards, professional status pills.
   - `app.component.ts`: Clean layout, clean light-themed footer.
3. **Automated Testing & Coverage**:
   - Verify frontend unit tests (21 tests) and backend tests (93 tests).
   - Ensure bundle builds cleanly and test coverage remains >= 70%.
4. **Verification & Deployment**:
   - Rebuild Docker frontend container.
   - Verify visually via headless checks and verify clean rendering.
