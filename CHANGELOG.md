<!-- markdownlint-disable MD024 -->
# CHANGELOG — The Jade Narrative

All notable changes to this project are documented in this file.

Format: [Version] — YYYY-MM-DD

---

## [0.5.13] — 2026-04-03

### Fixed

- **Super Admin Routing** (`src/app/login/page.tsx`, `src/app/account/page.tsx`, `src/app/admin/layout.tsx`)
  - Login and route guards now honor `auth.users.raw_app_meta_data` first
  - Super admin accounts bootstrap with metadata so they can route to `/admin` immediately

## [0.5.12] — 2026-04-03

### Fixed

- **Account Route Redirect** (`src/app/account/page.tsx`)
  - Admin and super-admin sessions are now redirected away from `/account` to `/admin`
  - Prevents privileged users from landing in the customer dashboard

## [0.5.11] — 2026-04-03

### Fixed

- **Super Admin Redirect** (`src/app/login/page.tsx`)
  - Login now prioritizes `profiles.is_super_admin = true` so super admin accounts land on `/admin`
  - Preserves existing customer fallback to `/account` for non-admin users

## [0.5.10] — 2026-04-03

### Added

- **Super Admin Bootstrap Helper** (`.supabase/bootstrap_super_admin.sql`)
  - Added a one-time local SQL file to mark an existing account as super admin by email

## [0.5.9] — 2026-04-03

### Fixed

- **Supabase Signup Trigger** (`.supabase/full_schema.sql`)
  - Removed stray trigger lines that were outside the function body
  - Kept the phone write-back inside `public.handle_new_user_profile()` only

## [0.5.8] — 2026-04-03

### Changed

- **Favicon Refinement** (`src/app/icon.svg`, `src/app/apple-icon.svg`)
  - Reworked the icon into a simpler, higher-contrast jade mark for clearer tab visibility

## [0.5.7] — 2026-04-03

### Changed

- **Browser Favicon** (`src/app/layout.tsx`, `src/app/icon.svg`, `src/app/apple-icon.svg`)
  - Replaced the default app icon with a custom jade emblem
  - Set metadata icons to the new SVG assets for consistent tab and iOS display

## [0.5.6] — 2026-04-03

### Added

- **Custom Brand Logo** (`public/jade-logo.svg`)
  - Added a bespoke emerald/jade emblem for the storefront brand
  - Integrated in the navbar, footer, and admin sidebar

## [0.5.5] — 2026-04-03

### Changed

- **Registration Form** (`src/app/login/page.tsx`)
  - Added required phone number field to account registration
  - Registration now stores `full_name` and `phone` in auth metadata for profile creation

- **Customer Profile Autofill Data** (`src/app/account/page.tsx`, `.supabase/full_schema.sql`)
  - Account page now reads `full_name`, `phone`, and `address`
  - Signup trigger persists phone into `profiles` for later prefill flows

## [0.5.4] — 2026-04-03

### Security

- **Privilege Escalation Prevention** (`.supabase/full_schema.sql`)
  - Revoked direct updates to `profiles.role` and `profiles.is_super_admin` for anon/authenticated
  - Kept customer profile edits limited to non-privileged columns (`full_name`, `phone`, `address`)

- **Super Admin Function Lockdown** (`.supabase/full_schema.sql`)
  - Removed execute grants for anon/authenticated on `is_super_admin`, `grant_admin`, `revoke_admin`
  - Granted execute only to `service_role`

- **Order Insert Policy Hardening** (`.supabase/full_schema.sql`)
  - Replaced open insert check with `user_id IS NULL OR user_id = auth.uid()`

## [0.5.3] — 2026-04-03

### Added

- **Local Supabase SQL Bundle** (`.supabase/full_schema.sql`)
  - Added a consolidated SQL bootstrap file for schema + policies + triggers + auth helpers
  - Includes DB-only super-admin role management functions

### Changed

- **Publish Safety** (`.gitignore`)
  - Added `.supabase/` to gitignore so local DB operations are not published to GitHub

## [0.5.2] — 2026-04-03

### Added

- **Sign-up on Login Page** (`src/app/login/page.tsx`)
  - Added register mode directly on `/login`
  - New accounts are created with default customer metadata
  - Added success notice when email verification is required

### Changed

- **Customer-first Login Copy** (`src/app/login/page.tsx`)
  - Updated messaging to focus on shopping/customer journey only
  - Removed admin-oriented wording from the visible login description

## [0.5.1] — 2026-04-03

### Added

- **Customer Account Page** (`src/app/account/page.tsx`)
  - Introduced `/account` as the default post-login dashboard for customer users
  - Route requires authentication and redirects guests to `/login?next=/account`

### Changed

- **Unified Login Redirect Logic** (`src/app/login/page.tsx`)
  - Login now supports both customer and admin accounts on one page
  - After sign-in, role is loaded from `profiles` to determine destination:
    - `admin` -> `/admin`
    - non-admin -> `/account`
  - Added safety fallback so non-admin users are not redirected into admin paths via `next`

## [0.5.0] — 2026-04-03

### Added

- **Admin Login Page** (`src/app/login/page.tsx`)
  - Dedicated sign-in screen for back-office access
  - Uses Supabase email/password auth (`signInWithPassword`)
  - Supports redirect target via `?next=` query
  - Displays forbidden message when account is not admin

- **Reusable Admin Auth Guard** (`src/lib/auth/admin.ts`)
  - Added `requireAdmin()` helper for route-level authorization
  - Validates both active session and `profiles.role = 'admin'`
  - Returns standardized JSON errors for unauthorized access

- **Admin Session UI in Sidebar** (`src/components/layout/AdminSidebar.tsx`)
  - Shows signed-in admin name/email in profile block
  - Added `Đăng xuất` button using Supabase `auth.signOut()`

### Changed

- **Admin Layout Protection** (`src/app/admin/layout.tsx`)
  - Converted to async server layout
  - Redirects unauthenticated users to `/login?next=/admin`
  - Redirects non-admin users to `/login?next=/admin&error=forbidden`

- **Admin API Authorization**
  - `GET /api/admin/stats` now requires admin auth guard
  - `GET /api/admin/customers` now requires admin auth guard
  - Unauthorized calls return `401`, non-admin calls return `403`

## [0.4.0] — 2026-04-03

### Added

- **CartDrawer** (`src/components/storefront/CartDrawer.tsx`)
  - Slide-in panel from the right with backdrop blur overlay
  - Displays all cart items: image, product name, size, unit price × quantity
  - Inline quantity +/− controls per item (calls `updateQuantity` directly)
  - Hover-reveal delete button per item (`onRemoveItem`)
  - Footer shows subtotal + "Tiến hành thanh toán" button linking to `/checkout`
  - Empty state with "Khám phá sản phẩm" link
  - Smooth CSS transform (`translate-x-full` → `translate-x-0`) via Tailwind `duration-300`

- **Navbar cart icon opens CartDrawer** — bag icon converted from `<Link href="/checkout">` to `<button>` that sets `cartOpen = true`. CartDrawer renders adjacent to the `<nav>` tag. Badge count unchanged.

- **"Mua ngay" Buy-Now flow** (`src/app/products/[slug]/page.tsx`)
  - `handleBuyNow()` builds a single-item `Cart` object from current product + selected size + quantity
  - Saves it to `sessionStorage` under key `jade_narrative_buynow`
  - Navigates to `/checkout` without touching the regular localStorage cart
  - "Mua ngay" button changed from `<Link>` to `<button onClick={handleBuyNow}>`

- **Checkout page buy-now detection** (`src/app/checkout/page.tsx`)
  - On mount reads `sessionStorage.getItem("jade_narrative_buynow")`
  - If found, sets `buynowCart` state → `effectiveCart = buynowCart ?? cart`
  - All cart references in render (items list, payment panels, summary count) use `effectiveCart`
  - Info banner: *"Mua ngay — Chỉ thanh toán sản phẩm này, không ảnh hưởng đến giỏ hàng của bạn"*
  - `handlePaymentSuccess`: clears sessionStorage buynow if in buy-now mode, otherwise clears regular cart
  - MoMo `onOrderCreated` also respects buy-now vs regular cart distinction

### Fixed

- **Product detail parse error** — description string contained Unicode curly quotes `"Loại A"` (U+201C/U+201D) inside a double-quoted JS string. Turbopack's ECMAScript parser treated `"` as a string terminator. Fixed by escaping to `\"Loại A\"`.

---

## [0.3.0] — 2026-04-03

### Added

- **Sandbox Payment Mode** — both VietQR and MoMo now work without any API credentials
  - VietQR sandbox uses `img.vietqr.io` free static image URL — generates a real, scannable QR with just bank details
  - MoMo sandbox redirects to `/sandbox/momo` — a local simulator page styled after the real MoMo UI
  - Both auto-upgrade to production when real credentials are set in `.env.local`
- **MoMo Sandbox Page** (`src/app/sandbox/momo/page.tsx`)
  - Displays order amount, description, and order reference
  - "Xác nhận thanh toán" button marks order as paid via internal API and redirects to success
  - "Hủy bỏ" button cancels and returns to checkout
- **Sandbox Confirm API** (`POST /api/sandbox/momo/confirm`)
  - Marks order `payment_status = 'paid'` and `shipping_status = 'confirmed'` in Supabase
  - Returns `403 Forbidden` in production (when `MOMO_PARTNER_CODE` is set)
- **MoMo IPN Webhook** (`POST /api/payment/momo/webhook`)
  - Handles MoMo's Instant Payment Notification
  - Verifies HMAC-SHA256 signature before updating order status
  - Sets `payment_status = 'paid'` and records `payment_reference` (transId) on success
  - Sets `payment_status = 'failed'` on non-zero result codes
- **Checkout Success Page** (`src/app/checkout/success/page.tsx`)
  - Fetches order by ID from URL query param `?orderId=`
  - Displays order number, items, totals, shipping address, estimated delivery date
  - Clears localStorage cart on page load
  - Links back to store and homepage
- **Admin API Routes**
  - `GET /api/admin/stats` — real KPIs from Supabase: total revenue, new orders (30-day), total customers, AOV, period-over-period % change
  - `GET /api/admin/customers` — profiles joined with order count and total spend, searchable
  - `GET/POST /api/categories` — list and create product categories
- **Admin Pages wired to Supabase** (all previously used hardcoded mock data)
  - **Dashboard** (`/admin`) — live KPIs from `/api/admin/stats`, real recent orders from `/api/orders`
  - **Products** (`/admin/products`) — loads from `/api/products`, full Add/Edit modal with all fields (name, slug, price, stock, category, ngũ hành, color, SKU, images, size options, description, certification, active/featured toggles), delete and status toggle wired to API
  - **Orders** (`/admin/orders`) — loads from `/api/orders`, inline shipping status dropdown saves to DB in real time, CSV export button, 4-stat summary row
  - **Customers** (`/admin/customers`) — loads from `/api/admin/customers`, VVIP filter (≥40 triệu), new member filter (last 3 months), live analytics widget

### Fixed

- **MoMo cart not clearing** — `MoMoPanel` now accepts `onOrderCreated` callback; checkout page calls `clearCart()` before MoMo redirect so cart is empty when the user returns
- **Express shipping icon** — shipping option button now correctly shows `check_circle` (filled) when express is selected, matching the standard option behaviour

### Technical Details

- VietQR sandbox detection: `!process.env.VIETQR_CLIENT_ID`
- MoMo sandbox detection: `!process.env.MOMO_PARTNER_CODE`
- Admin stats use `createAdminClient()` (service role key) to bypass RLS on `profiles`
- `GET /api/admin/stats` runs four Supabase queries in parallel via `Promise.all`
- Product slugs are auto-generated from name using `slugify()` in the Add modal

---

## [0.2.0] — 2026-04-03

### Added

- **Enhanced Cart System**: `useCart` hook integrates with `/api/orders` for order creation
  - New `createOrder()` method for seamless order submission
  - Exposed `isCreatingOrder` and `orderError` states for UI loading/error feedback
  - Automatic cart clearing on successful payment
- **Checkout Payment Components**: Refactored payment logic into reusable components
  - `components/checkout/VietQRPanel.tsx` — standalone VietQR payment with QR generation and auto-polling
  - `components/checkout/MoMoPanel.tsx` — standalone MoMo payment with gateway redirect
  - Both components accept cart, shipping, and form data as props
  - Callback support for payment success handlers
- **Improved Checkout Page** (`src/app/checkout/page.tsx`)
  - Refactored to use new payment panel components
  - Cleaner separation of concerns (form, shipping, payment logic)
  - Callback-based payment handling
- **Cart-to-Order Data Flow**
  - Cart items automatically mapped to order_items with pricing snapshots
  - Stock validation in backend before order creation
  - Order number auto-generated by database trigger (JN-00000 format)

### Technical Details

- Payment panel components are fully encapsulated with their own state management
- VietQR polling logic moved from checkout page into VietQRPanel component
- MoMo redirect flow handled entirely by payment provider (no polling needed)
- All payment operations go through `/api/payment/{vietqr|momo}` endpoints

---

## [0.1.0] — 2026-04-03

### Added

- **Project Initialization**: Next.js 14 (App Router) with TypeScript, Tailwind CSS, ESLint
- **Supabase Integration**: `@supabase/supabase-js` + `@supabase/ssr` for SSR-compatible auth
- **Design System**: Full custom Tailwind theme — emerald green (#006d36) primary palette, gold tertiary (#e0a935), Material Design surface color system, Noto Serif + Manrope typography
- **Database Schema**: `profiles`, `categories`, `products`, `orders`, `order_items` with RLS policies and PostgreSQL trigger functions (see `AI.md` Section 4)
- **Environment Config**: `.env.example` with all required variable names
- **Shared Components**: `Navbar`, `Footer`, `AdminSidebar`, `AdminTopbar`
- **Storefront Pages**: Homepage, Product Listing (`/products`), Product Detail (`/products/[slug]`), Checkout (`/checkout`)
- **Admin Pages**: Dashboard, Product Management, Order Management, Customer Management
- **API Routes**: `/api/products`, `/api/orders`, `/api/payment/vietqr`, `/api/payment/momo/webhook`
- **Payment Architecture**: VietQR dynamic QR generation, MoMo HMAC-SHA256 request signing
- **Cart**: `useCart` hook with localStorage persistence
