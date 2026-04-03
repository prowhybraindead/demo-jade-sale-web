"use client";

import { useState, useEffect } from "react";
import { formatPrice } from "@/lib/utils";
import type { Cart } from "@/types";

export interface VietQRPanelProps {
  cart: Cart;
  shippingFee: number;
  shippingMethod: "standard" | "express";
  formData: {
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    shipping_address: string;
  };
  onPaymentSuccess?: (orderId: string) => void;
  isProcessing?: boolean;
}

interface QRState {
  loading: boolean;
  qrUrl: string | null;
  orderId: string | null;
  error: string | null;
  polling: boolean;
}

export function VietQRPanel({
  cart,
  shippingFee,
  shippingMethod,
  formData,
  onPaymentSuccess,
  isProcessing = false,
}: VietQRPanelProps) {
  const [qrState, setQrState] = useState<QRState>({
    loading: false,
    qrUrl: null,
    orderId: null,
    error: null,
    polling: false,
  });

  const subtotal = cart.total;
  const total = subtotal + shippingFee;

  const isFormValid =
    formData.customer_name &&
    formData.customer_phone &&
    formData.customer_email &&
    formData.shipping_address;

  /**
   * Generate a VietQR code via the API.
   * Creates the order and receives the QR image.
   */
  const generateVietQR = async () => {
    if (!isFormValid || cart.items.length === 0) {
      setQrState((prev) => ({
        ...prev,
        error: "Vui lòng điền đầy đủ thông tin đơn hàng",
      }));
      return;
    }

    setQrState({
      loading: true,
      qrUrl: null,
      orderId: null,
      error: null,
      polling: false,
    });

    try {
      const res = await fetch("/api/payment/vietqr", {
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
          payment_method: "vietqr",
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
        throw new Error(data.error || "Không thể tạo mã QR");
      }

      setQrState({
        loading: false,
        qrUrl: data.qrDataURL || data.qrUrl,
        orderId: data.orderId,
        error: null,
        polling: true, // Start polling after successful QR generation
      });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Lỗi không xác định";
      setQrState({
        loading: false,
        qrUrl: null,
        orderId: null,
        error: errorMsg,
        polling: false,
      });
    }
  };

  /**
   * Poll for payment confirmation every 5 seconds.
   * When payment_status changes to 'paid', redirect to success page.
   */
  useEffect(() => {
    if (!qrState.orderId || !qrState.polling) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/orders/${qrState.orderId}`);
        const data = await res.json();

        if (data.payment_status === "paid") {
          // Payment confirmed!
          setQrState((prev) => ({ ...prev, polling: false }));
          if (onPaymentSuccess) {
            onPaymentSuccess(qrState.orderId!);
          } else {
            // Default redirect
            window.location.href = `/checkout/success?orderId=${qrState.orderId}`;
          }
        }
      } catch {
        // Silent fail — keep polling
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [qrState.orderId, qrState.polling, onPaymentSuccess]);

  return (
    <div className="space-y-6">
      <div className="bg-surface-container-lowest p-8 shadow-sm">
        {!qrState.qrUrl ? (
          <>
            <h3
              className="text-lg font-bold mb-4"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              VietQR - Mã QR Ngân Hàng
            </h3>
            <p className="text-sm text-on-surface-variant mb-6">
              Quét mã QR bằng ứng dụng ngân hàng hoặc ví điện tử của bạn để thanh toán.
            </p>

            <button
              onClick={generateVietQR}
              disabled={
                !isFormValid || cart.items.length === 0 || qrState.loading || isProcessing
              }
              className="w-full py-3 px-4 bg-primary text-on-primary font-bold text-sm uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-container transition-colors"
            >
              {qrState.loading ? "Đang tạo mã QR..." : "Tạo mã QR"}
            </button>

            {qrState.error && (
              <div className="mt-4 p-4 bg-error-container text-on-error-container text-sm rounded-sm">
                {qrState.error}
              </div>
            )}

            {(!isFormValid || cart.items.length === 0) && (
              <div className="mt-4 p-4 bg-surface-container text-on-surface-variant text-sm rounded-sm">
                💡 Vui lòng điền thông tin giao hàng để tiếp tục
              </div>
            )}
          </>
        ) : (
          <>
            <h3
              className="text-lg font-bold mb-4"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              Quét mã QR để thanh toán
            </h3>

            <div className="flex flex-col items-center gap-6">
              {/* QR Code Image */}
              <div className="p-4 bg-white rounded-sm shadow-sm">
                <img
                  src={qrState.qrUrl}
                  alt="VietQR Code"
                  className="w-64 h-64 object-contain"
                />
              </div>

              {/* Order Reference */}
              <div className="text-center">
                <p className="text-sm text-on-surface-variant mb-2">Mã đơn hàng:</p>
                <p
                  className="text-lg font-mono font-bold text-primary"
                  style={{ fontFamily: "monospace" }}
                >
                  {qrState.orderId?.slice(0, 8).toUpperCase()}
                </p>
              </div>

              {/* Status Message */}
              <div className="w-full p-4 bg-primary-fixed-dim text-on-primary text-sm text-center rounded-sm">
                ⏳ Đang chờ xác nhận thanh toán...
                <br />
                <span className="text-xs opacity-80">
                  Chúng tôi sẽ tự động cập nhật khi thanh toán được hoàn tất.
                </span>
              </div>
            </div>
          </>
        )}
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
