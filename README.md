# The Jade Narrative

> Vietnamese Jade & Feng Shui Jewelry — E-Commerce Platform

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwind-css)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?logo=supabase)](https://supabase.com)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel)](https://vercel.com)

A luxury e-commerce experience for authentic jade jewelry and feng shui artifacts — built for the Vietnamese market with **Next.js 14 App Router**, **Supabase**, and native Vietnamese payment integrations (VietQR + MoMo Wallet).

---

## Overview

The Jade Narrative is a full-stack e-commerce platform featuring a complete shopping flow from product discovery to payment confirmation, a fully-wired admin panel, and payment integrations that work out of the box in **sandbox mode** without any API credentials.

**Design system:** Emerald green primary `#006d36` · Gold accent `#e0a935` · Noto Serif headlines · Manrope body — editorial luxury aesthetic.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS — custom Material Design 3 token system |
| Database | Supabase (PostgreSQL + Row Level Security + Auth) |
| Payment | VietQR (dynamic QR / static sandbox), MoMo Wallet (HMAC-SHA256) |
| Deployment | Vercel |

---

## Features

### Storefront

- **Homepage** — hero, featured products, feng shui element guide
- **Product listing** — filter by category, ngũ hành element, color, price range
- **Product detail** — image gallery, size selector, quantity, certification accordion
- **Cart drawer** — slide-in panel with quantity controls and item management (no page reload)
- **Buy Now** — single-product checkout via sessionStorage temp cart, does not affect regular cart
- **Checkout** — shipping address form, standard / express shipping, VietQR + MoMo payment panels
- **Order confirmation** — displays order number, items, totals, shipping address, estimated delivery

### Payments

- **VietQR** — generates a real, scannable QR code from bank details (sandbox: free static image, no API key required)
- **MoMo Wallet** — full HMAC-SHA256 request signing and IPN webhook handler (sandbox: local simulator page)
- **Auto-polling** — VietQR panel polls `GET /api/orders/:id` every 5 seconds for payment confirmation
- Both methods upgrade to production automatically when credentials are added to `.env.local`

### Admin

- **Dashboard** — live KPIs from Supabase: revenue, new orders (30-day), customers, AOV, period-over-period % change
- **Products** — full Add/Edit modal (name, slug, price, stock, category, ngũ hành, images, size options, certifications), status toggle, bulk delete
- **Orders** — inline shipping status dropdown with real-time DB save, CSV export
- **Customers** — order count and total spend per profile, VVIP filter (≥ 40 triệu), new member filter (3 months)

---

## Getting Started

### 1 — Install dependencies

```bash
npm install
```

### 2 — Configure environment

```bash
cp .env.example .env.local
```

Minimum required to run in sandbox mode:

```env
# Supabase (required)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# VietQR sandbox — no API key needed, just bank details
VIETQR_BANK_ID=MB
VIETQR_ACCOUNT_NO=0000000000
VIETQR_ACCOUNT_NAME=THE JADE NARRATIVE

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

MoMo sandbox needs **no configuration** — it works with zero credentials.

### 3 — Set up the database

Run the following in your Supabase SQL editor (full schema in `AI.md` Section 4):

```sql
-- Order number sequence and trigger
CREATE SEQUENCE order_number_seq START 10000;

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.order_number := 'JN-' || LPAD(nextval('order_number_seq')::TEXT, 5, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_order_number BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- Stock decrement RPC (called on order creation)
CREATE OR REPLACE FUNCTION decrement_stock(product_id UUID, qty INT)
RETURNS VOID AS $$
  UPDATE products SET stock = stock - qty WHERE id = product_id AND stock >= qty;
$$ LANGUAGE SQL;
```

### 4 — Run the development server

```bash
npm run dev
```

| URL | Description |
| --- | --- |
| `http://localhost:3000` | Storefront |
| `http://localhost:3000/admin` | Admin panel |
| `http://localhost:3000/sandbox/momo` | MoMo payment simulator |

---

## Project Structure

```text
src/
├── app/
│   ├── page.tsx                        # Homepage
│   ├── products/
│   │   ├── page.tsx                    # Product listing with filters
│   │   └── [slug]/page.tsx             # Product detail page
│   ├── checkout/
│   │   ├── page.tsx                    # Checkout (form + payment panels)
│   │   └── success/page.tsx            # Order confirmation
│   ├── sandbox/momo/page.tsx           # MoMo simulator (dev only)
│   ├── admin/
│   │   ├── page.tsx                    # Dashboard — live KPIs
│   │   ├── products/page.tsx           # Product CRUD
│   │   ├── orders/page.tsx             # Order management
│   │   └── customers/page.tsx          # Customer list
│   └── api/
│       ├── products/                   # GET/POST + [id] GET/PUT/DELETE
│       ├── orders/                     # GET/POST + [id] GET/PUT
│       ├── categories/                 # GET/POST
│       ├── payment/
│       │   ├── vietqr/                 # POST — create order + generate QR
│       │   └── momo/
│       │       ├── route.ts            # POST — create order + initiate MoMo
│       │       └── webhook/route.ts    # POST — MoMo IPN (HMAC-SHA256)
│       ├── admin/
│       │   ├── stats/                  # GET — dashboard KPIs (30-day)
│       │   └── customers/              # GET — profiles + order stats
│       └── sandbox/momo/confirm/       # POST — sandbox payment confirm
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx                  # Sticky navbar — opens CartDrawer
│   │   ├── Footer.tsx
│   │   ├── AdminSidebar.tsx
│   │   └── AdminTopbar.tsx
│   ├── storefront/
│   │   └── CartDrawer.tsx              # Slide-in cart panel
│   └── checkout/
│       ├── VietQRPanel.tsx             # QR generation + 5s auto-polling
│       └── MoMoPanel.tsx               # MoMo redirect flow
├── hooks/
│   ├── useCart.ts                      # localStorage cart + createOrder()
│   └── useAuth.ts                      # Auth state wrapper
├── lib/
│   ├── supabase/                       # Browser + server + admin clients
│   ├── payment/
│   │   ├── vietqr.ts                   # Sandbox/production QR logic
│   │   └── momo.ts                     # Sandbox/production MoMo logic
│   └── utils.ts                        # formatPrice, slugify, getInitials…
└── types/index.ts                      # Shared TypeScript types
```

---

## Payment Sandbox

Both payment methods work immediately after cloning — no API accounts needed.

### VietQR Sandbox

Set your bank details in `.env.local`. The app uses VietQR's **free public image service** — no `VIETQR_CLIENT_ID` required:

```env
VIETQR_BANK_ID=MB
VIETQR_ACCOUNT_NO=0000000000
VIETQR_ACCOUNT_NAME=THE JADE NARRATIVE
```

The generated QR is a real, scannable image. To upgrade to the dynamic API (amount pre-filled), also add `VIETQR_CLIENT_ID` and `VIETQR_API_KEY`.

### MoMo Sandbox

No configuration needed. When `MOMO_PARTNER_CODE` is not set, MoMo payments redirect to `/sandbox/momo` — a local simulator styled after the real MoMo app. Clicking **"Xác nhận thanh toán"** instantly marks the order as paid in Supabase.

To activate real MoMo, set all `MOMO_*` variables. The sandbox confirm endpoint returns `403 Forbidden` in production automatically.

---

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/products` | List products — filter by `category`, `element`, `color`, `min_price`, `max_price` |
| `POST` | `/api/products` | Create product |
| `GET/PUT/DELETE` | `/api/products/[id]` | Single product operations |
| `GET` | `/api/orders` | List orders — filter by `shipping_status`, paginated |
| `POST` | `/api/orders` | Create order — validates stock, creates order_items |
| `GET/PUT` | `/api/orders/[id]` | Get order / update shipping status |
| `GET/POST` | `/api/categories` | List and create product categories |
| `POST` | `/api/payment/vietqr` | Create order + generate VietQR code |
| `POST` | `/api/payment/momo` | Create order + initiate MoMo gateway |
| `POST` | `/api/payment/momo/webhook` | MoMo IPN handler (HMAC-SHA256 verified) |
| `GET` | `/api/admin/stats` | Dashboard KPIs — 30-day period comparison |
| `GET` | `/api/admin/customers` | Customer profiles + order count + total spend |
| `POST` | `/api/sandbox/momo/confirm` | Dev only — mark order as paid instantly |

---

## Cart System

### Regular Cart

Persisted in `localStorage` (`jade_narrative_cart`). The cart icon in the Navbar opens a **slide-in CartDrawer** with inline quantity controls and item removal — no page navigation required.

### Buy Now

Clicking **"Mua ngay"** on a product detail page saves a single-item cart to `sessionStorage` (`jade_narrative_buynow`) and redirects to `/checkout`. The checkout page detects this mode, uses the temp cart exclusively, and shows an info banner. The regular cart is never modified. The sessionStorage entry is cleared after payment or when the browser tab closes.

---

## Admin Routes

| Route | Feature |
| --- | --- |
| `/admin` | Dashboard — live revenue, order, customer KPIs with period-over-period trend |
| `/admin/products` | Products table — Add/Edit modal (all fields), status toggle, bulk delete |
| `/admin/orders` | Orders table — inline shipping status update, CSV export, 4-stat summary |
| `/admin/customers` | Customer list — total spend, VVIP badge (≥ 40 triệu), new member filter |

Admin routes use `createAdminClient()` (Supabase service role key) to bypass RLS where needed.

---

## Switching to Production

1. Add `VIETQR_CLIENT_ID` + `VIETQR_API_KEY` → activates dynamic VietQR API
2. Add all `MOMO_*` variables → activates real MoMo gateway
3. Set `MOMO_IPN_URL` to your Vercel domain + `/api/payment/momo/webhook`
4. Set `MOMO_REDIRECT_URL` to your domain + `/checkout/success`
5. Deploy to Vercel — sandbox routes are safe to leave in (confirm API returns `403` in production)

---

## Environment Variables

```env
# Supabase (required)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# VietQR — sandbox works with just bank details, no CLIENT_ID needed
VIETQR_BANK_ID=
VIETQR_ACCOUNT_NO=
VIETQR_ACCOUNT_NAME=
VIETQR_CLIENT_ID=          # Optional — activates dynamic QR API
VIETQR_API_KEY=            # Optional — required alongside CLIENT_ID

# MoMo — all optional; sandbox works with no credentials
MOMO_PARTNER_CODE=
MOMO_ACCESS_KEY=
MOMO_SECRET_KEY=
MOMO_API_ENDPOINT=         # https://test-payment.momo.vn or production URL
MOMO_IPN_URL=              # https://yourdomain.com/api/payment/momo/webhook
MOMO_REDIRECT_URL=         # https://yourdomain.com/checkout/success

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

*Built with Next.js · Supabase · Tailwind CSS*
