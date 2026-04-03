"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) {
      setError("Không tìm thấy mã đơn hàng.");
      setLoading(false);
      return;
    }

    fetch(`/api/orders/${orderId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Không thể tải thông tin đơn hàng");
        return res.json();
      })
      .then((data: Order) => {
        setOrder(data);
        // Clear cart from localStorage on success page load
        try {
          localStorage.removeItem("jade_narrative_cart");
        } catch {
          // ignore
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderId]);

  const estimatedDelivery = () => {
    const today = new Date();
    const days = order?.shipping_method === "express" ? 1 : 3;
    today.setDate(today.getDate() + days);
    return today.toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <>
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 md:px-12 py-20">
        {loading && (
          <div className="text-center py-20 text-on-surface-variant">
            <span className="material-symbols-outlined text-5xl mb-4 block animate-spin text-primary">
              progress_activity
            </span>
            <p className="text-sm uppercase tracking-widest font-label">Đang tải...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-20">
            <span className="material-symbols-outlined text-5xl mb-4 block text-error">
              error_outline
            </span>
            <p className="text-on-surface-variant mb-6">{error}</p>
            <Link
              href="/"
              className="inline-block px-8 py-3 bg-primary text-on-primary font-label font-bold text-xs tracking-widest uppercase"
            >
              Về trang chủ
            </Link>
          </div>
        )}

        {!loading && !error && order && (
          <div className="space-y-12">
            {/* Success Header */}
            <div className="text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <span
                  className="material-symbols-outlined text-4xl text-primary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  check_circle
                </span>
              </div>
              <h1
                className="text-4xl font-bold tracking-tight text-on-background"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                Đặt hàng thành công
              </h1>
              <p className="text-on-surface-variant text-sm max-w-sm mx-auto">
                Cảm ơn bạn đã tin tưởng The Jade Narrative. Đơn hàng của bạn đã được xác nhận.
              </p>
            </div>

            {/* Order Info Card */}
            <div className="bg-surface-container-lowest p-8 shadow-sm space-y-6">
              <div className="flex justify-between items-start border-b border-outline-variant/20 pb-6">
                <div>
                  <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1">
                    Mã đơn hàng
                  </p>
                  <p
                    className="text-2xl font-bold text-primary tracking-tight"
                    style={{ fontFamily: "var(--font-headline)" }}
                  >
                    {order.order_number}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1">
                    Trạng thái thanh toán
                  </p>
                  <span
                    className={`text-xs font-bold uppercase tracking-widest px-3 py-1 ${
                      order.payment_status === "paid"
                        ? "bg-primary/10 text-primary"
                        : "bg-tertiary-container/30 text-tertiary"
                    }`}
                  >
                    {order.payment_status === "paid" ? "Đã thanh toán" : "Chờ thanh toán"}
                  </span>
                </div>
              </div>

              {/* Items */}
              {order.order_items && order.order_items.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant">
                    Sản phẩm đặt mua
                  </p>
                  {order.order_items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center text-sm"
                    >
                      <div className="flex items-center gap-3">
                        {item.product_image && (
                          <div className="w-10 h-10 bg-surface-container overflow-hidden flex-shrink-0">
                            <img
                              src={item.product_image}
                              alt={item.product_name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div>
                          <span
                            className="font-medium"
                            style={{ fontFamily: "var(--font-headline)" }}
                          >
                            {item.product_name}
                          </span>
                          {item.size && (
                            <span className="text-on-surface-variant text-xs ml-2">
                              Size {item.size}
                            </span>
                          )}
                          <span className="text-on-surface-variant text-xs ml-2">
                            x{item.quantity}
                          </span>
                        </div>
                      </div>
                      <span className="font-bold text-primary">
                        {formatPrice(item.total_price)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Order Totals */}
              <div className="border-t border-outline-variant/20 pt-6 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Tạm tính</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Phí vận chuyển</span>
                  <span>
                    {order.shipping_fee === 0
                      ? "Miễn phí"
                      : formatPrice(order.shipping_fee)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t border-outline-variant/20 mt-2">
                  <span>Tổng cộng</span>
                  <span className="text-primary">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Delivery Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-surface-container p-6 space-y-2">
                <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant">
                  Địa chỉ giao hàng
                </p>
                <p className="font-bold">{order.customer_name}</p>
                <p className="text-sm text-on-surface-variant">{order.customer_phone}</p>
                <p className="text-sm text-on-surface-variant">{order.shipping_address}</p>
              </div>

              <div className="bg-surface-container p-6 space-y-2">
                <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant">
                  Dự kiến giao hàng
                </p>
                <p className="font-bold" style={{ fontFamily: "var(--font-headline)" }}>
                  {estimatedDelivery()}
                </p>
                <p className="text-sm text-on-surface-variant">
                  {order.shipping_method === "express"
                    ? "Giao hàng hỏa tốc (trong vòng 24h)"
                    : "Giao hàng tiêu chuẩn (2–3 ngày làm việc)"}
                </p>
                <p className="text-xs text-on-surface-variant mt-2">
                  Phương thức thanh toán:{" "}
                  <span className="font-bold uppercase">
                    {order.payment_method === "vietqr"
                      ? "VietQR"
                      : order.payment_method === "momo"
                      ? "MoMo Wallet"
                      : "COD"}
                  </span>
                </p>
              </div>
            </div>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link
                href="/products"
                className="px-8 py-3 bg-primary text-on-primary font-label font-bold text-xs tracking-widest uppercase text-center hover:bg-primary-container transition-colors"
              >
                Tiếp tục mua sắm
              </Link>
              <Link
                href="/"
                className="px-8 py-3 border border-outline-variant text-on-surface font-label font-bold text-xs tracking-widest uppercase text-center hover:border-primary hover:text-primary transition-colors"
              >
                Về trang chủ
              </Link>
            </div>

            {/* Footnote */}
            <div className="text-center text-xs text-on-surface-variant opacity-60">
              <p>
                Một email xác nhận đơn hàng đã được gửi tới{" "}
                <span className="font-bold">{order.customer_email}</span>.
              </p>
              <p className="mt-1">
                Mọi thắc mắc vui lòng liên hệ với chúng tôi kèm mã đơn hàng{" "}
                <span className="font-bold">{order.order_number}</span>.
              </p>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
