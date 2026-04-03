"use client";

import { useState, useEffect, useCallback } from "react";
import AdminTopbar from "@/components/layout/AdminTopbar";
import { formatPrice } from "@/lib/utils";
import type { Order, ShippingStatus, PaymentStatus } from "@/types";

type FilterTab = "all" | "pending" | "confirmed" | "shipping" | "delivered" | "cancelled";

const TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "pending", label: "Chờ xác nhận" },
  { key: "confirmed", label: "Đã xác nhận" },
  { key: "shipping", label: "Đang giao hàng" },
  { key: "delivered", label: "Đã hoàn tất" },
  { key: "cancelled", label: "Đã hủy" },
];

const SHIPPING_OPTIONS: { value: ShippingStatus; label: string }[] = [
  { value: "pending", label: "Chờ xác nhận" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "shipping", label: "Đang giao" },
  { value: "delivered", label: "Đã giao hàng" },
  { value: "cancelled", label: "Đã hủy" },
];

const SHIPPING_CLASS: Record<ShippingStatus, string> = {
  pending: "bg-surface-container-high text-stone-500",
  confirmed: "bg-tertiary-container/30 text-tertiary",
  shipping: "bg-primary/10 text-primary",
  delivered: "bg-emerald-900 text-white",
  cancelled: "bg-error-container text-on-error-container",
};

const PAYMENT_CLASS: Record<PaymentStatus, string> = {
  pending: "text-tertiary",
  paid: "text-primary",
  failed: "text-error",
  refunded: "text-stone-400",
};

const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  pending: "Chờ thanh toán",
  paid: "Đã thanh toán",
  failed: "Lỗi thanh toán",
  refunded: "Đã hoàn tiền",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadOrders = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: "50" });
    if (activeTab !== "all") params.set("shipping_status", activeTab);

    fetch(`/api/orders?${params}`)
      .then((r) => r.json())
      .then((res) => {
        setOrders(res.data ?? []);
        setTotal(res.total ?? 0);
      })
      .finally(() => setLoading(false));
  }, [activeTab]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const filteredOrders = orders.filter((o) => {
    if (!search) return true;
    return (
      o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      o.order_number.includes(search) ||
      o.customer_email.toLowerCase().includes(search.toLowerCase())
    );
  });

  const updateShippingStatus = async (
    orderId: string,
    status: ShippingStatus
  ) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shipping_status: status }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, shipping_status: status } : o
          )
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const totalRevenue = orders
    .filter((o) => o.payment_status === "paid")
    .reduce((sum, o) => sum + o.total, 0);

  const pendingCount = orders.filter(
    (o) => o.shipping_status === "pending"
  ).length;

  return (
    <>
      <AdminTopbar placeholder="Tìm kiếm đơn hàng..." onSearch={setSearch} />

      <section className="p-12 lingwen-pattern">
        {/* Header */}
        <div className="mb-12 flex justify-between items-end">
          <div>
            <span className="text-secondary font-bold tracking-[0.2em] uppercase text-xs mb-2 block font-label">
              Hệ thống quản trị
            </span>
            <h2
              className="text-4xl font-bold text-on-surface tracking-tight"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              Danh Sách Đơn Hàng
            </h2>
          </div>
          <button
            onClick={() => {
              // Export as CSV
              const rows = [
                ["Mã ĐH", "Khách hàng", "Email", "Ngày đặt", "Tổng tiền", "Thanh toán", "Vận chuyển"],
                ...filteredOrders.map((o) => [
                  o.order_number,
                  o.customer_name,
                  o.customer_email,
                  new Date(o.created_at).toLocaleDateString("vi-VN"),
                  o.total.toString(),
                  o.payment_status,
                  o.shipping_status,
                ]),
              ];
              const csv = rows.map((r) => r.join(",")).join("\n");
              const blob = new Blob([csv], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `orders-${Date.now()}.csv`;
              a.click();
            }}
            className="px-6 py-2 bg-gradient-to-br from-primary to-primary-container text-on-primary text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            Xuất CSV
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-1.5 text-xs font-bold tracking-wider uppercase transition-all flex-shrink-0 ${
                activeTab === tab.key
                  ? "bg-emerald-900 text-white"
                  : "bg-surface-container-highest text-on-surface-variant hover:bg-emerald-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders Table */}
        {loading ? (
          <div className="bg-surface-container-lowest p-12 text-center text-on-surface-variant shadow-sm">
            <span className="material-symbols-outlined text-4xl animate-spin block mb-2 text-primary">
              progress_activity
            </span>
            Đang tải đơn hàng...
          </div>
        ) : (
          <div className="bg-surface-container-lowest shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low">
                  {[
                    "Mã Đơn Hàng",
                    "Khách Hàng",
                    "Ngày Đặt",
                    "Tổng Tiền",
                    "Thanh Toán",
                    "Vận Chuyển",
                    "Thao Tác",
                  ].map((h) => (
                    <th
                      key={h}
                      className={`px-6 py-5 text-[11px] font-bold uppercase tracking-[0.15em] text-on-surface-variant/70 font-label ${
                        h === "Thao Tác" ? "text-right" : ""
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="group hover:bg-emerald-50/30 transition-colors border-b border-surface-variant/20"
                  >
                    <td className="px-6 py-6 font-medium text-sm text-primary">
                      {order.order_number}
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-on-surface">
                          {order.customer_name}
                        </span>
                        <span className="text-[10px] text-stone-400 font-medium">
                          {order.customer_email}
                        </span>
                        <span className="text-[10px] text-stone-400">
                          {order.customer_phone}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-6 text-sm text-stone-600">
                      {new Date(order.created_at).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-6 py-6 text-sm font-bold text-on-surface">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            order.payment_status === "paid"
                              ? "bg-primary"
                              : order.payment_status === "failed"
                              ? "bg-error"
                              : "bg-tertiary"
                          }`}
                        />
                        <div className="flex flex-col">
                          <span
                            className={`text-[11px] font-bold uppercase tracking-wider ${
                              PAYMENT_CLASS[order.payment_status]
                            }`}
                          >
                            {PAYMENT_LABEL[order.payment_status]}
                          </span>
                          <span className="text-[10px] text-stone-400 uppercase">
                            {order.payment_method === "vietqr"
                              ? "VietQR"
                              : order.payment_method === "momo"
                              ? "MoMo"
                              : "COD"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <select
                        value={order.shipping_status}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          updateShippingStatus(
                            order.id,
                            e.target.value as ShippingStatus
                          )
                        }
                        className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest border-none outline-none cursor-pointer rounded-sm ${
                          SHIPPING_CLASS[order.shipping_status] ??
                          "bg-surface-container-high text-stone-500"
                        } disabled:opacity-60`}
                      >
                        {SHIPPING_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <a
                        href={`/checkout/success?orderId=${order.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-800 text-xs font-bold uppercase tracking-widest border-b border-emerald-800/30 hover:border-emerald-800 transition-all"
                      >
                        Chi tiết
                      </a>
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-on-surface-variant text-sm"
                    >
                      Không có đơn hàng nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination info */}
        <div className="mt-8 flex justify-between items-center text-stone-500 text-xs">
          <div>
            Hiển thị {filteredOrders.length} trong số {total} đơn hàng
          </div>
        </div>
      </section>

      {/* Quick Insights */}
      <section className="px-12 pb-12 grid grid-cols-4 gap-6">
        <div className="bg-surface-container p-6 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            Doanh thu (trang hiện tại)
          </span>
          <div>
            <h3
              className="text-2xl font-bold text-primary"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              {formatPrice(totalRevenue)}
            </h3>
            <p className="text-[10px] text-stone-400 mt-1">
              {orders.filter((o) => o.payment_status === "paid").length} đơn đã thanh toán
            </p>
          </div>
        </div>

        <div className="bg-tertiary-container p-6 flex flex-col justify-between text-on-tertiary-container">
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">
            Đơn hàng cần xử lý
          </span>
          <h3
            className="text-4xl font-bold"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {pendingCount}
          </h3>
        </div>

        <div className="bg-surface-container p-6 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            Đang giao hàng
          </span>
          <h3
            className="text-4xl font-bold text-primary"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {orders.filter((o) => o.shipping_status === "shipping").length}
          </h3>
        </div>

        <div className="bg-surface-container p-6 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            Đã giao thành công
          </span>
          <h3
            className="text-4xl font-bold text-primary"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            {orders.filter((o) => o.shipping_status === "delivered").length}
          </h3>
        </div>
      </section>
    </>
  );
}
