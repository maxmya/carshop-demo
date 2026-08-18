# FEAT-005: Strict UI Theme & Light Mode Correction

## Metadata
- **ID**: FEAT-005
- **Branch**: `feature/FEAT-005-strict-ui-theme-light-mode`
- **Specification**: `/home/maxmya/Downloads/plan/strict-ui-theme-light-mode-correction.md`
- **Status**: IN_PROGRESS

## Objective
Replace the aggressive, orange-heavy dark "AI dashboard" look with a clean, professional, commercial Arabic-first Light Mode theme. Establish centralized design tokens in `styles.css` that allow instant customization once real branding is provided, and eliminate hardcoded dark colors and arbitrary styles across all storefront and admin components.

## Acceptance Criteria
1. **Light Mode as Default**: Clean white/light-grey background (`#f8fafc`), white surfaces (`#ffffff`), slate text (`#0f172a`), subtle borders (`#e2e8f0`), and professional corporate accents (`#1e40af` navy / `#0f766e` teal).
2. **Themeability**: All colors, radii, and shadows driven strictly by CSS custom properties in `styles.css`.
3. **Restrained Commercial E-Commerce Aesthetic**: No glowing borders, neon accents, dark neon cards, or oversized radii. Looks like a real Egyptian automotive parts shop.
4. **Clean Modals & Drawers**: Solid white/light surfaces with crisp typography, comfortable padding, and soft ambient drop shadows.
5. **Quality Gates Passing**: All frontend and backend unit test suites pass (≥70% coverage floor maintained).
