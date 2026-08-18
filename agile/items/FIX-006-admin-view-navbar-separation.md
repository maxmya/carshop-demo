# FIX-006: Hide Customer Navigation & Cart In Admin View

## Metadata
- **ID**: FIX-006
- **Branch**: `fix/FIX-006-admin-view-navbar-separation`
- **Status**: IN_PROGRESS

## Objective
Enforce strict visual role separation in the navbar and footer. When in Admin View (`currentTab === 'admin'`), all customer navigation links ("الكتالوج والقطع", "مرآب سياراتي", "جدول الصيانة والزيوت", "طلباتي") and customer actions (Shopping Cart button) MUST NOT be shown. Only admin management controls, admin mode indicator, storefront preview link, and admin profile/logout must be visible.

## Acceptance Criteria
1. When `activeTab === 'admin'`, customer links (`nav.nav-links`) are completely hidden.
2. When `activeTab === 'admin'`, shopping cart trigger button (`.cart-btn`) is completely hidden.
3. In admin mode, a clear admin portal indicator and "معاينة المتجر للعملاء" button are provided.
4. When `activeTab !== 'admin'`, customer navigation links and shopping cart button are displayed as normal.
5. All automated unit tests pass.
