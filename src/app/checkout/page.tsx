"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { VietQRPanel } from "@/components/checkout/VietQRPanel";
import { MoMoPanel } from "@/components/checkout/MoMoPanel";
import { useCart } from "@/hooks/useCart";
import { formatPrice } from "@/lib/utils";
import type { Cart } from "@/types";

const BUYNOW_KEY = "jade_narrative_buynow";

type ShippingMethod = "standard" | "express";
type PaymentTab = "vietqr" | "momo";

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const [buynowCart, setBuynowCart] = useState<Cart | null>(null);
  const [shipping, setShipping] = useState<ShippingMethod>("standard");
  const [paymentTab, setPaymentTab] = useState<PaymentTab>("vietqr");

  // Detect buy-now temp cart from sessionStorage
  useEffect(() => {
    const stored = sessionStorage.getItem(BUYNOW_KEY);
    if (stored) {
      try {
        setBuynowCart(JSON.parse(stored));
      } catch {
        sessionStorage.removeItem(BUYNOW_KEY);
      }
    }
  }, []);

  const isBuyNow = buynowCart !== null;
  const effectiveCart = isBuyNow ? buynowCart : cart;

  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    shipping_address: "",
  });

  const shippingFee = shipping === "express" ? 50000 : 0;
  const subtotal = effectiveCart.total;
  const total = subtotal + shippingFee;

  const handleFormChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePaymentSuccess = (orderId: string) => {
    if (isBuyNow) {
      sessionStorage.removeItem(BUYNOW_KEY);
      setBuynowCart(null);
    } else {
      clearCart();
    }
    window.location.href = `/checkout/success?orderId=${orderId}`;
  };

  return (
    <>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <header className="mb-12">
          <h1
            className="text-4xl font-bold text-on-background tracking-tight mb-2"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            Thanh Toán
          </h1>
          <p className="text-on-surface-variant">
            Kiểm tra thông tin đơn hàng và phương thức vận chuyển của bạn.
          </p>
          {isBuyNow && (
            <div className="mt-4 flex items-center gap-3 px-5 py-3 bg-tertiary-container/30 border border-tertiary/20 text-on-surface w-fit">
              <span className="material-symbols-outlined text-tertiary text-sm">bolt</span>
              <span className="font-label text-xs uppercase tracking-widest text-tertiary font-bold">
                Mua ngay — Chỉ thanh toán sản phẩm này, không ảnh hưởng đến giỏ hàng của bạn
              </span>
            </div>
          )}
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-16">
            {/* Cart Summary */}
            <section>
              <h2
                className="text-xl font-semibold mb-6 flex items-center gap-3"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                <span className="material-symbols-outlined text-primary">
                  shopping_cart
                </span>
                Giỏ hàng của bạn
              </h2>

              {effectiveCart.items.length === 0 ? (
                <div className="text-center py-12 text-on-surface-variant">
                  <span className="material-symbols-outlined text-5xl mb-3 block opacity-30">
                    shopping_bag
                  </span>
                  <p className="font-label text-sm uppercase tracking-widest mb-4">
                    Giỏ hàng trống
                  </p>
                  <Link
                    href="/products"
                    className="inline-block px-6 py-3 bg-primary text-on-primary font-label font-bold text-xs tracking-widest uppercase"
                  >
                    Khám phá sản phẩm
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {effectiveCart.items.map((item, idx) => (
                    <div
                      key={`${item.product_id}-${item.size}-${idx}`}
                      className="bg-surface-container-lowest p-6 flex gap-6 items-start shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="w-24 h-24 bg-surface-container overflow-hidden flex-shrink-0">
                        {item.product_image && (
                          <img
                            className="w-full h-full object-cover"
                            src={item.product_image}
                            alt={item.product_name}
                          />
                        )}
                      </div>
                      <div className="flex-1 flex justify-between">
                        <div>
                          <h3
                            className="font-bold text-lg"
                            style={{ fontFamily: "var(--font-headline)" }}
                          >
                            {item.product_name}
                          </h3>
                          {item.size && (
                            <p className="text-sm text-on-surface-variant mt-1">
                              Size: {item.size}
                            </p>
                          )}
                          <p className="text-sm mt-4 font-medium">
                            Số lượng: {String(item.quantity).padStart(2, "0")}
                          </p>
                        </div>
                        <div className="text-right">
                          <p
                            className="font-bold text-primary"
                            style={{ fontFamily: "var(--font-headline)" }}
                          >
                            {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Shipping Address Form */}
            <section className="bg-surface-container p-8 relative overflow-hidden">
              <div className="lingwen-pattern absolute inset-0 opacity-40" />
              <div className="relative z-10">
                <h2
                  className="text-xl font-semibold mb-8 flex items-center gap-3"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  <span className="material-symbols-outlined text-primary">
                    location_on
                  </span>
                  Địa chỉ giao hàng
                </h2>
                <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2 font-label">
                      Họ và Tên
                    </label>
                    <input
                      className="w-full bg-transparent border-b border-outline-variant py-3 px-0 focus:outline-none focus:border-primary transition-colors"
                      placeholder="Nguyễn Văn A"
                      type="text"
                      value={form.customer_name}
                      onChange={(e) => handleFormChange("customer_name", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2 font-label">
                      Số điện thoại
                    </label>
                    <input
                      className="w-full bg-transparent border-b border-outline-variant py-3 px-0 focus:outline-none focus:border-primary transition-colors"
                      placeholder="090 123 4567"
                      type="tel"
                      value={form.customer_phone}
                      onChange={(e) => handleFormChange("customer_phone", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2 font-label">
                      Email (Nhận hóa đơn)
                    </label>
                    <input
                      className="w-full bg-transparent border-b border-outline-variant py-3 px-0 focus:outline-none focus:border-primary transition-colors"
                      placeholder="khachhang@email.com"
                      type="email"
                      value={form.customer_email}
                      onChange={(e) => handleFormChange("customer_email", e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2 font-label">
                      Địa chỉ chi tiết
                    </label>
                    <input
                      className="w-full bg-transparent border-b border-outline-variant py-3 px-0 focus:outline-none focus:border-primary transition-colors"
                      placeholder="Số nhà, Tên đường, Phường/Xã..."
                      type="text"
                      value={form.shipping_address}
                      onChange={(e) => handleFormChange("shipping_address", e.target.value)}
                    />
                  </div>
                </form>
              </div>
            </section>

            {/* Shipping Method */}
            <section>
              <h2
                className="text-xl font-semibold mb-6 flex items-center gap-3"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                <span className="material-symbols-outlined text-primary">
                  local_shipping
                </span>
                Phương thức vận chuyển
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => setShipping("standard")}
                  className={`border-2 p-5 flex items-center justify-between cursor-pointer transition-all ${
                    shipping === "standard"
                      ? "border-primary bg-primary/5"
                      : "border-outline-variant hover:border-primary"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={`material-symbols-outlined ${
                        shipping === "standard" ? "text-primary" : "text-outline"
                      }`}
                      style={
                        shipping === "standard"
                          ? { fontVariationSettings: "'FILL' 1" }
                          : undefined
                      }
                    >
                      check_circle
                    </span>
                    <div className="text-left">
                      <p className="font-bold">Giao hàng tiêu chuẩn</p>
                      <p className="text-xs text-on-surface-variant">
                        2 - 3 ngày làm việc
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-primary">Miễn phí</span>
                </button>

                <button
                  onClick={() => setShipping("express")}
                  className={`border-2 p-5 flex items-center justify-between cursor-pointer transition-all ${
                    shipping === "express"
                      ? "border-primary bg-primary/5"
                      : "border-outline-variant hover:border-primary"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={`material-symbols-outlined ${
                        shipping === "express" ? "text-primary" : "text-outline"
                      }`}
                      style={
                        shipping === "express"
                          ? { fontVariationSettings: "'FILL' 1" }
                          : undefined
                      }
                    >
                      {shipping === "express" ? "check_circle" : "circle"}
                    </span>
                    <div className="text-left">
                      <p className="font-bold">Giao hàng hỏa tốc</p>
                      <p className="text-xs text-on-surface-variant">
                        Trong vòng 24h
                      </p>
                    </div>
                  </div>
                  <span className="font-bold">50.000đ</span>
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Payment & Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-8">
              {/* Payment Methods */}
              <section className="bg-surface-container-lowest p-8 shadow-sm rounded-sm">
                <h2
                  className="text-xl font-semibold mb-6"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  Phương thức thanh toán
                </h2>

                {/* Tabs */}
                <div className="flex gap-4 mb-8 border-b border-outline-variant/30">
                  <button
                    onClick={() => setPaymentTab("vietqr")}
                    className={`flex-1 py-3 px-4 flex items-center justify-center gap-2 border-b-2 transition-all font-bold text-sm ${
                      paymentTab === "vietqr"
                        ? "border-primary text-primary"
                        : "border-transparent text-outline hover:text-on-surface"
                    }`}
                  >
                    <span className="material-symbols-outlined">qr_code_2</span>
                    VietQR
                  </button>
                  <button
                    onClick={() => setPaymentTab("momo")}
                    className={`flex-1 py-3 px-4 flex items-center justify-center gap-2 border-b-2 transition-all text-sm ${
                      paymentTab === "momo"
                        ? "border-primary text-primary font-bold"
                        : "border-transparent text-outline hover:text-on-surface"
                    }`}
                  >
                    <span className="material-symbols-outlined">
                      account_balance_wallet
                    </span>
                    MoMo
                  </button>
                </div>

                {/* VietQR Panel Component */}
                {paymentTab === "vietqr" && (
                  <VietQRPanel
                    cart={effectiveCart}
                    shippingFee={shippingFee}
                    shippingMethod={shipping}
                    formData={form}
                    onPaymentSuccess={handlePaymentSuccess}
                  />
                )}

                {/* MoMo Panel Component */}
                {paymentTab === "momo" && (
                  <MoMoPanel
                    cart={effectiveCart}
                    shippingFee={shippingFee}
                    shippingMethod={shipping}
                    formData={form}
                    onOrderCreated={(orderId) => {
                      if (isBuyNow) {
                        sessionStorage.removeItem(BUYNOW_KEY);
                        setBuynowCart(null);
                      } else {
                        clearCart();
                      }
                      void orderId;
                    }}
                  />
                )}
              </section>

              {/* Order Summary */}
              <section className="bg-surface-container-highest p-8 rounded-sm">
                <h2
                  className="text-lg font-bold mb-6 border-b border-outline-variant/30 pb-4"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  Tóm tắt đơn hàng
                </h2>
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between text-sm">
                    <span className="text-on-surface-variant">
                      Tạm tính ({effectiveCart.item_count} sản phẩm)
                    </span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-on-surface-variant">Phí vận chuyển</span>
                    <span className={shippingFee === 0 ? "text-primary font-medium" : ""}>
                      {shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-end mb-10">
                  <span
                    className="text-lg font-bold"
                    style={{ fontFamily: "var(--font-headline)" }}
                  >
                    Tổng cộng
                  </span>
                  <div className="text-right">
                    <span
                      className="block text-2xl font-bold text-primary tracking-tight"
                      style={{ fontFamily: "var(--font-headline)" }}
                    >
                      {formatPrice(total)}
                    </span>
                    <span className="text-[10px] text-on-surface-variant uppercase tracking-widest">
                      (Đã bao gồm thuế VAT)
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-center gap-8 opacity-40 grayscale">
                  <span
                    className="italic text-xs"
                    style={{ fontFamily: "var(--font-headline)" }}
                  >
                    The Jade Narrative
                  </span>
                  <span className="material-symbols-outlined">security</span>
                  <span className="material-symbols-outlined">sync</span>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
