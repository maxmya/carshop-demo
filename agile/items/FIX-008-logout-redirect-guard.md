# FIX-008: Immediate Session Invalidation & Route Guard on Logout

## Metadata
- **ID**: FIX-008
- **Branch**: `fix/FIX-008-logout-redirect-guard`
- **Status**: IN_PROGRESS

## Objective
Ensure that whenever an administrator or user logs out, all auth tokens and stored credentials are immediately purged, all sensitive in-memory state is wiped, and the application immediately redirects to the public storefront home view (`catalog`).

## Acceptance Criteria
- [x] On logout, `auth_token` and `auth_user` are wiped immediately from localStorage.
- [x] If on the admin portal or protected screens upon logout, view immediately redirects to `'catalog'`.
- [x] In-memory sensitive admin state (products, customers 360, orders, vehicles) is wiped immediately upon loss of admin role.
- [x] All automated unit and integration tests pass.
