"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminTopbar from "@/components/layout/AdminTopbar";
import { formatPrice, getInitials } from "@/lib/utils";
import type { Order } from "@/types";

interface Stats {
  total_revenue: number;
  new_orders: number;
  total_customers: number;
  average_order_value: number;
  revenue_change_pct: number;
  orders_change_pct: number;
  aov_change_pct: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/stats").then((r) => r.json()),
      fetch("/api/orders?limit=5").then((r) => r.json()),
    ])
      .then(([statsData, ordersData]) => {
        setStats(statsData);
        setRecentOrders(ordersData.data ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const kpis = stats
    ? [
        {
          label: "Tổng Doanh Thu",
          value: formatPrice(stats.total_revenue),
          change: `${stats.revenue_change_pct >= 0 ? "+" : ""}${stats.revenue_change_pct}% so với tháng trước`,
          icon: "payments",
          positive: stats.revenue_change_pct > 0 ? true : stats.revenue_change_pct < 0 ? false : null,
        },
        {
          label: "Đơn Hàng Mới (30 ngày)",
          value: stats.new_orders.toString(),
          change: `${stats.orders_change_pct >= 0 ? "+" : ""}${stats.orders_change_pct}%`,
          icon: "shopping_cart",
          positive: stats.orders_change_pct > 0 ? true : stats.orders_change_pct < 0 ? false : null,
        },
        {
          label: "Tổng Khách Hàng",
          value: stats.total_customers.toLocaleString("vi-VN"),
          change: "Tổng cộng",
          icon: "group",
          positive: null,
        },
        {
          label: "Giá Trị Trung Bình",
          value: formatPrice(stats.average_order_value),
          change: `${stats.aov_change_pct >= 0 ? "+" : ""}${stats.aov_change_pct}%`,
          icon: "analytics",
          positive: stats.aov_change_pct > 0 ? true : stats.aov_change_pct < 0 ? false : null,
        },
      ]
    : [];

  const shippingLabel: Record<string, string> = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    shipping: "Đang giao",
    delivered: "Đã giao",
    cancelled: "Đã hủy",
  };

  const shippingClass: Record<string, string> = {
    pending: "bg-stone-100 text-stone-500",
    confirmed: "bg-tertiary-container/20 text-tertiary",
    shipping: "bg-primary/10 text-primary",
    delivered: "bg-primary text-on-primary",
    cancelled: "bg-error-container text-on-error-container",
  };

  return (
    <>
      <AdminTopbar placeholder="TÌM KIẾM..." />
      <section className="p-12 space-y-12 lingwen-pattern">
        {/* Page Header */}
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <span className="text-[10px] tracking-[0.3em] uppercase text-secondary font-bold">
              Tổng quan hệ thống
            </span>
            <h2
              className="text-4xl font-bold text-on-surface"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              Bảng điều khiển
            </h2>
          </div>
          <Link
            href="/admin/products"
            className="px-6 py-3 bg-gradient-to-br from-primary to-primary-container text-on-primary text-[10px] font-bold tracking-widest uppercase shadow-xl shadow-primary/10 flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            Thêm sản phẩm mới
          </Link>
        </div>

        {/* KPI Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-surface-container-lowest p-8 h-36 animate-pulse rounded-sm"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {kpis.map((card) => (
              <div
                key={card.label}
                className="bg-surface-container-lowest p-8 flex flex-col gap-4 shadow-sm relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <span className="material-symbols-outlined text-6xl text-primary">
                    {card.icon}
                  </span>
                </div>
                <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400">
                  {card.label}
                </span>
                <div className="flex flex-col">
                  <span
                    className="text-2xl font-bold"
                    style={{ fontFamily: "var(--font-headline)" }}
                  >
                    {card.value}
                  </span>
                  <span
                    className={`text-[10px] flex items-center gap-1 font-bold mt-1 ${
                      card.positive === true
                        ? "text-primary"
                        : card.positive === false
                        ? "text-error"
                        : "text-tertiary"
                    }`}
                  >
                    <span className="material-symbols-outlined text-xs">
                      {card.positive === true
                        ? "trending_up"
                        : card.positive === false
                        ? "trending_down"
                        : "remove"}
                    </span>
                    {card.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-surface-container-lowest p-10 shadow-sm">
            <div className="flex justify-between items-center mb-12">
              <h3
                className="text-xl font-bold"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                Hiệu Suất Doanh Thu (30 ngày)
              </h3>
              <div className="flex gap-4">
                <span className="flex items-center gap-2 text-[10px] uppercase font-bold text-stone-400">
                  <span className="w-3 h-3 bg-primary rounded-full" /> Doanh thu
                </span>
              </div>
            </div>
            <div className="h-64 flex items-end justify-between gap-1 border-b border-outline-variant/20 relative">
              <div className="w-full h-full absolute">
                <svg
                  className="w-full h-full px-4 overflow-visible"
                  preserveAspectRatio="none"
                  viewBox="0 0 100 100"
                >
                  <defs>
                    <linearGradient id="grad1" x1="0%" x2="0%" y1="0%" y2="100%">
                      <stop offset="0%" style={{ stopColor: "#006d36", stopOpacity: 1 }} />
                      <stop offset="100%" style={{ stopColor: "#006d36", stopOpacity: 0 }} />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,80 Q10,70 20,75 T40,60 T60,65 T80,40 T100,50"
                    fill="none"
                    stroke="#006d36"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M0,80 Q10,70 20,75 T40,60 T60,65 T80,40 T100,50 V100 H0 Z"
                    fill="url(#grad1)"
                    opacity="0.1"
                  />
                </svg>
              </div>
            </div>
            <div className="flex justify-between mt-4 text-[10px] text-stone-400 uppercase tracking-widest px-2">
              <span>01 T.{new Date(Date.now() - 30 * 864e5).getMonth() + 1}</span>
              <span>15 T.{new Date(Date.now() - 15 * 864e5).getMonth() + 1}</span>
              <span>Hôm nay</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-10 shadow-sm">
            <h3
              className="text-xl font-bold mb-8"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              Trạng thái đơn hàng
            </h3>
            {loading ? (
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-6 bg-surface-container animate-pulse rounded" />
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {[
                  {
                    label: "Chờ xác nhận",
                    count: recentOrders.filter((o) => o.shipping_status === "pending").length,
                    color: "bg-tertiary-container",
                  },
                  {
                    label: "Đang giao hàng",
                    count: recentOrders.filter((o) => o.shipping_status === "shipping").length,
                    color: "bg-primary-container",
                  },
                  {
                    label: "Đã giao",
                    count: recentOrders.filter((o) => o.shipping_status === "delivered").length,
                    color: "bg-primary",
                  },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                      <span>{bar.label}</span>
                      <span>{bar.count}</span>
                    </div>
                    <div className="h-1 w-full bg-surface-container overflow-hidden">
                      <div
                        className={`h-full ${bar.color}`}
                        style={{
                          width: recentOrders.length
                            ? `${(bar.count / recentOrders.length) * 100}%`
                            : "0%",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Orders Table */}
        <div className="bg-surface-container-lowest p-10 shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <h3
              className="text-2xl font-bold text-on-surface"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              Đơn Hàng Gần Đây
            </h3>
            <Link
              href="/admin/orders"
              className="text-[10px] font-bold uppercase tracking-widest text-primary border-b border-primary/20 pb-1 hover:border-primary transition-all"
            >
              Xem tất cả
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-surface-container animate-pulse rounded" />
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <p className="text-center text-on-surface-variant py-12 text-sm">
              Chưa có đơn hàng nào.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[10px] uppercase tracking-[0.2em] text-stone-400 font-bold border-b border-outline-variant/10">
                    <th className="pb-6">ID Đơn Hàng</th>
                    <th className="pb-6">Khách Hàng</th>
                    <th className="pb-6">Phương thức</th>
                    <th className="pb-6">Ngày Đặt</th>
                    <th className="pb-6">Tổng Cộng</th>
                    <th className="pb-6">Trạng Thái</th>
                    <th className="pb-6 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="group hover:bg-surface-container-low/50 transition-colors"
                    >
                      <td className="py-6 font-medium text-primary">
                        {order.order_number}
                      </td>
                      <td className="py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-primary text-xs font-bold">
                            {getInitials(order.customer_name)}
                          </div>
                          <div>
                            <p className="font-medium">{order.customer_name}</p>
                            <p className="text-[10px] text-stone-400">
                              {order.customer_email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-6 text-xs uppercase text-on-surface-variant">
                        {order.payment_method === "vietqr"
                          ? "VietQR"
                          : order.payment_method === "momo"
                          ? "MoMo"
                          : "COD"}
                      </td>
                      <td className="py-6 text-stone-400">
                        {new Date(order.created_at).toLocaleDateString("vi-VN")}
                      </td>
                      <td className="py-6 font-bold text-emerald-900">
                        {formatPrice(order.total)}
                      </td>
                      <td className="py-6">
                        <span
                          className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-sm ${
                            shippingClass[order.shipping_status] ??
                            "bg-stone-100 text-stone-500"
                          }`}
                        >
                          {shippingLabel[order.shipping_status] ?? order.shipping_status}
                        </span>
                      </td>
                      <td className="py-6 text-right">
                        <Link href="/admin/orders">
                          <button className="material-symbols-outlined text-stone-400 hover:text-primary transition-colors">
                            more_horiz
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <footer className="pt-12 pb-6 border-t border-outline-variant/10 flex justify-between items-center text-[10px] uppercase tracking-widest text-stone-400 font-bold">
          <span>© {new Date().getFullYear()} The Jade Narrative. Bản quyền thuộc về phòng quản trị.</span>
          <div className="flex gap-8">
            <Link href="/admin/orders" className="hover:text-primary transition-colors">
              Xem tất cả đơn hàng
            </Link>
            <Link href="/admin/products" className="hover:text-primary transition-colors">
              Quản lý sản phẩm
            </Link>
          </div>
        </footer>
      </section>
    </>
  );
}
