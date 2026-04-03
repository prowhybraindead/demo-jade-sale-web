"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { formatPrice } from "@/lib/utils";

/**
 * MoMo Sandbox Payment Simulator
 *
 * This page simulates the MoMo payment UI for local development.
 * Only shown when MOMO_PARTNER_CODE is not set in .env.local.
 *
 * Flow:
 *   1. /api/payment/momo returns payUrl → /sandbox/momo?orderId=...
 *   2. User sees this page with order info
 *   3. User clicks "Xác nhận thanh toán" or "Hủy bỏ"
 *   4. On confirm: POST /api/sandbox/momo/confirm → order marked as 'paid'
 *   5. Redirect to the original redirectUrl (checkout success page)
 */
export default function MoMoSandboxPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "";
  const amount = parseInt(searchParams.get("amount") ?? "0", 10);
  const orderInfo = searchParams.get("orderInfo") ?? "Thanh toán đơn hàng";
  const redirectUrl = searchParams.get("redirectUrl") ?? "/";

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "cancelled">(
    "idle"
  );
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setStatus("loading");
    setError(null);

    try {
      const res = await fetch("/api/sandbox/momo/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Xác nhận thất bại");
      }

      setStatus("success");
      setTimeout(() => {
        window.location.href = redirectUrl;
      }, 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi không xác định");
      setStatus("idle");
    }
  };

  const handleCancel = () => {
    setStatus("cancelled");
    setTimeout(() => {
      window.location.href = "/checkout";
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#a50064] flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl overflow-hidden shadow-2xl">
        {/* MoMo-style header */}
        <div className="bg-[#a50064] px-6 pt-8 pb-12 text-white text-center">
          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mx-auto mb-4">
            <span className="text-[#a50064] text-3xl font-black">M</span>
          </div>
          <p className="text-sm font-medium opacity-80 mb-1">Ví MoMo</p>
          <p className="text-xs opacity-60 uppercase tracking-widest">
            [SANDBOX — MÔI TRƯỜNG THỬ NGHIỆM]
          </p>
        </div>

        {/* Card content */}
        <div className="-mt-6 bg-white rounded-t-2xl px-6 pb-8 pt-6 space-y-6">
          {status === "success" ? (
            <div className="text-center space-y-3 py-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <span className="text-green-600 text-3xl">✓</span>
              </div>
              <p className="font-bold text-gray-800">Thanh toán thành công!</p>
              <p className="text-xs text-gray-500">Đang chuyển hướng...</p>
            </div>
          ) : status === "cancelled" ? (
            <div className="text-center space-y-3 py-4">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto">
                <span className="text-red-500 text-3xl">✕</span>
              </div>
              <p className="font-bold text-gray-800">Đã hủy thanh toán</p>
              <p className="text-xs text-gray-500">Đang quay lại trang thanh toán...</p>
            </div>
          ) : (
            <>
              {/* Order info */}
              <div className="space-y-3">
                <div className="text-center">
                  <p className="text-xs text-gray-500 mb-1">Số tiền thanh toán</p>
                  <p className="text-3xl font-black text-[#a50064]">
                    {formatPrice(amount)}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 text-sm space-y-2">
                  <div className="flex justify-between text-gray-600">
                    <span>Nội dung</span>
                    <span className="font-medium text-right max-w-[55%] text-gray-800">
                      {orderInfo}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Mã đơn</span>
                    <span className="font-mono text-xs text-gray-800">
                      {orderId.slice(0, 12)}...
                    </span>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 text-xs text-yellow-800 text-center">
                  Đây là môi trường sandbox. Không có tiền thật nào được xử lý.
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-xs text-red-700 text-center">
                  {error}
                </div>
              )}

              {/* Action buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleConfirm}
                  disabled={status === "loading"}
                  className="w-full py-3 bg-[#a50064] text-white font-bold rounded-xl disabled:opacity-60 hover:bg-[#8a0054] transition-colors"
                >
                  {status === "loading" ? "Đang xử lý..." : "Xác nhận thanh toán"}
                </button>
                <button
                  onClick={handleCancel}
                  disabled={status === "loading"}
                  className="w-full py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Hủy bỏ
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
