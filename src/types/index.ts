// =============================================
// The Jade Narrative — Shared TypeScript Types
// =============================================

export type FengShuiElement = "Kim" | "Moc" | "Thuy" | "Hoa" | "Tho";

export type PaymentMethod = "vietqr" | "momo" | "cod";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type ShippingStatus =
  | "pending"
  | "confirmed"
  | "shipping"
  | "delivered"
  | "cancelled";
export type ShippingMethod = "standard" | "express";
export type UserRole = "customer" | "admin";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number; // VND integer
  category_id?: string;
  category?: Category;
  images: string[];
  feng_shui_element?: FengShuiElement;
  color?: string;
  size_options: string[];
  stock: number;
  sku?: string;
  is_active: boolean;
  is_featured: boolean;
  certification?: string;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name?: string;
  phone?: string;
  address?: string;
  role: UserRole;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_image?: string;
  size?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
  product?: Product;
}

export interface Order {
  id: string;
  order_number: string;
  user_id?: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  shipping_address: string;
  shipping_method: ShippingMethod;
  shipping_fee: number;
  subtotal: number;
  total: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  shipping_status: ShippingStatus;
  payment_reference?: string;
  momo_deeplink?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  profile?: Profile;
}

// ---- Cart ----
export interface CartItem {
  product_id: string;
  product_name: string;
  product_image?: string;
  price: number;
  size?: string;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  item_count: number;
}

// ---- API Payloads ----
export interface CreateOrderPayload {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  shipping_address: string;
  shipping_method: ShippingMethod;
  payment_method: PaymentMethod;
  items: {
    product_id: string;
    size?: string;
    quantity: number;
  }[];
  notes?: string;
}

export interface VietQRResponse {
  code: string;
  desc: string;
  data?: {
    acpId: number;
    bankCode: string;
    bankName: string;
    bankShortName: string;
    qrCode: string;
    qrDataURL: string;
  };
}

export interface MoMoResponse {
  partnerCode: string;
  orderId: string;
  requestId: string;
  amount: number;
  responseTime: number;
  message: string;
  resultCode: number;
  payUrl: string;
  shortLink: string;
  deeplink?: string;
}

// ---- Filters ----
export interface ProductFilters {
  category?: string;
  feng_shui_element?: FengShuiElement;
  color?: string;
  min_price?: number;
  max_price?: number;
  sort?: "popular" | "price_asc" | "price_desc" | "newest";
  page?: number;
  limit?: number;
}

// ---- Admin Stats ----
export interface DashboardStats {
  total_revenue: number;
  new_orders: number;
  total_customers: number;
  average_order_value: number;
  revenue_change_pct: number;
  orders_change_pct: number;
}
