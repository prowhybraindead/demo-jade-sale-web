"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/utils";
import type { Cart } from "@/types";

export interface MoMoPanelProps {
  cart: Cart;
  shippingFee: number;
  shippingMethod: "standard" | "express";
  formData: {
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    shipping_address: string;
  };
  onOrderCreated?: (orderId: string) => void;
  isProcessing?: boolean;
}

interface MoMoState {
  loading: boolean;
  error: string | null;
}

export function MoMoPanel({
  cart,
  shippingFee,
  shippingMethod,
  formData,
  onOrderCreated,
  isProcessing = false,
}: MoMoPanelProps) {
  const [momoState, setMomoState] = useState<MoMoState>({
    loading: false,
    error: null,
  });

  const subtotal = cart.total;
  const total = subtotal + shippingFee;

  const isFormValid =
    formData.customer_name &&
    formData.customer_phone &&
    formData.customer_email &&
    formData.shipping_address;

  /**
   * Initiate MoMo payment via the API.
   * MoMo will redirect the user to the payment page.
   */
  const handleMoMoPay = async () => {
    if (!isFormValid || cart.items.length === 0) {
      setMomoState({
        loading: false,
        error: "Vui lòng điền đầy đủ thông tin đơn hàng",
      });
      return;
    }

    setMomoState({ loading: true, error: null });

    try {
      const res = await fetch("/api/payment/momo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: formData.customer_name,
          customer_phone: formData.customer_phone,
          customer_email: formData.customer_email,
          shipping_address: formData.shipping_address,
          shipping_method: shippingMethod,
          shipping_fee: shippingFee,
          subtotal,
          total,
          payment_method: "momo",
          items: cart.items.map((item) => ({
            product_id: item.product_id,
            product_name: item.product_name,
            product_image: item.product_image,
            size: item.size,
            quantity: item.quantity,
            unit_price: item.price,
            total_price: item.price * item.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Không thể kết nối MoMo");
      }

      // Order created — notify parent to clear cart before redirecting
      if (onOrderCreated) {
        onOrderCreated(data.orderId);
      }

      // Redirect to MoMo payment gateway (or sandbox page)
      if (data.payUrl) {
        window.location.href = data.payUrl;
      } else {
        throw new Error("Không nhận được đường dẫn thanh toán từ MoMo");
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Lỗi không xác định";
      setMomoState({
        loading: false,
        error: errorMsg,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface-container-lowest p-8 shadow-sm">
        <h3
          className="text-lg font-bold mb-4"
          style={{ fontFamily: "var(--font-headline)" }}
        >
          🔐 MoMo Wallet
        </h3>
        <p className="text-sm text-on-surface-variant mb-6">
          Chuyển hướng đến ứng dụng MoMo để hoàn tất thanh toán. Bạn sẽ được trở lại
          trang đơn hàng sau khi xác nhận.
        </p>

        {momoState.error && (
          <div className="p-4 bg-error-container text-on-error-container text-sm rounded-sm mb-6">
            {momoState.error}
          </div>
        )}

        {(!isFormValid || cart.items.length === 0) && !momoState.error && (
          <div className="p-4 bg-surface-container text-on-surface-variant text-sm rounded-sm mb-6">
            💡 Vui lòng điền thông tin giao hàng để tiếp tục
          </div>
        )}

        {/* MoMo Benefits */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="p-4 bg-primary-fixed-dim rounded-sm text-sm">
            <div className="font-bold text-primary mb-1">✓ An toàn</div>
            <div className="text-xs text-on-primary-container">
              Mã hóa 256-bit
            </div>
          </div>
          <div className="p-4 bg-primary-fixed-dim rounded-sm text-sm">
            <div className="font-bold text-primary mb-1">✓ Nhanh chóng</div>
            <div className="text-xs text-on-primary-container">
              Xác nhận tức thì
            </div>
          </div>
          <div className="p-4 bg-primary-fixed-dim rounded-sm text-sm">
            <div className="font-bold text-primary mb-1">✓ Tiện lợi</div>
            <div className="text-xs text-on-primary-container">
              Không cần mở ngân hàng
            </div>
          </div>
        </div>

        <button
          onClick={handleMoMoPay}
          disabled={
            !isFormValid || cart.items.length === 0 || momoState.loading || isProcessing
          }
          className="w-full py-3 px-4 bg-primary text-on-primary font-bold text-sm uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-container transition-colors flex items-center justify-center gap-2"
        >
          {momoState.loading ? (
            <>
              <span className="inline-block animate-spin">⏳</span>
              Đang kết nối MoMo...
            </>
          ) : (
            <>
              <span>💳</span>
              Thanh toán với MoMo
            </>
          )}
        </button>
      </div>

      {/* Summary */}
      <div className="bg-surface-container p-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-on-surface-variant">Tạm tính:</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-on-surface-variant">Phí vận chuyển:</span>
          <span>{formatPrice(shippingFee)}</span>
        </div>
        <div className="flex justify-between font-bold text-lg border-t border-outline-variant pt-2 mt-2">
          <span>Tổng cộng:</span>
          <span className="text-primary">{formatPrice(total)}</span>
        </div>
      </div>
    </div>
  );
}
