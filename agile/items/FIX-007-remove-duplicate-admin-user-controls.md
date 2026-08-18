# FIX-007: Remove Duplicate Admin User Controls

## Metadata
- **ID**: FIX-007
- **Branch**: `fix/FIX-007-remove-duplicate-admin-user-controls`
- **Status**: IN_PROGRESS

## Objective
Remove the duplicate user profile / logout button block in `AdminDashboardComponent` header so user authentication controls are displayed once in the global navbar.

## Acceptance Criteria
- [x] User name and logout button rendered exclusively in the top navigation bar.
- [x] Duplicate controls in `AdminDashboardComponent` topbar removed.
- [x] All automated tests passing.
