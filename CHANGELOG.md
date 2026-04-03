<!-- markdownlint-disable MD024 -->
# CHANGELOG — The Jade Narrative

All notable changes to this project are documented in this file.

Format: [Version] — YYYY-MM-DD

---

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
