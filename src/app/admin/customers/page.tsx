"use client";

import { useState, useEffect, useCallback } from "react";
import { formatPrice } from "@/lib/utils";

type CustomerFilter = "all" | "vvip" | "new";

interface CustomerRow {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: string;
  created_at: string;
  total_orders: number;
  total_spend: number;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<CustomerFilter>("all");
  const [search, setSearch] = useState("");

  const loadCustomers = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: "50" });
    if (search) params.set("search", search);

    fetch(`/api/admin/customers?${params}`)
      .then((r) => r.json())
      .then((res) => {
        setCustomers(res.data ?? []);
        setTotal(res.total ?? 0);
      })
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    const timeout = setTimeout(loadCustomers, 300);
    return () => clearTimeout(timeout);
  }, [loadCustomers]);

  const filtered = customers.filter((c) => {
    if (filter === "vvip") return c.total_spend >= 40000000;
    if (filter === "new") {
      const joined = new Date(c.created_at);
      const cutoff = new Date();
      cutoff.setMonth(cutoff.getMonth() - 3);
      return joined >= cutoff;
    }
    return true;
  });

  const activeCount = customers.filter((c) => c.total_orders > 0).length;

  return (
    <>
      <header className="sticky top-0 w-full z-40 bg-white/80 backdrop-blur-xl flex justify-between items-center px-12 py-4">
        <div className="flex items-center bg-surface-container-low px-4 py-2 w-96">
          <span className="material-symbols-outlined text-outline text-sm">search</span>
          <input
            className="bg-transparent border-none focus:outline-none text-sm font-body ml-2 w-full"
            placeholder="Tìm kiếm khách hàng..."
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-6">
            <button className="material-symbols-outlined text-stone-400 hover:text-emerald-600 transition-colors">
              notifications
            </button>
          </div>
          <div className="h-8 w-px bg-outline-variant/30" />
          <p className="text-sm tracking-wide uppercase font-medium text-emerald-800">
            The Jade Narrative Admin
          </p>
        </div>
      </header>

      <main className="p-12 min-h-screen lingwen-pattern">
        {/* Header & Stats */}
        <div className="flex justify-between items-end mb-16">
          <div>
            <h2
              className="text-4xl font-light tracking-tight text-on-surface mb-2"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              Quản lý Khách hàng
            </h2>
            <p className="text-on-surface-variant text-sm">
              Xem và quản lý danh sách khách hàng trong hệ sinh thái Jade Narrative.
            </p>
          </div>
          <div className="flex gap-12">
            <div className="text-right">
              <p className="uppercase tracking-[0.2em] text-on-surface-variant text-[10px] mb-1 font-label">
                Tổng khách hàng
              </p>
              <p
                className="text-3xl text-primary"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {loading ? "—" : total.toLocaleString("vi-VN")}
              </p>
            </div>
            <div className="text-right">
              <p className="uppercase tracking-[0.2em] text-on-surface-variant text-[10px] mb-1 font-label">
                Đã mua hàng
              </p>
              <p
                className="text-3xl text-secondary"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {loading ? "—" : activeCount}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="flex items-center justify-between pb-4 border-b border-outline-variant/10">
            <div className="flex gap-4">
              {[
                { key: "all" as CustomerFilter, label: "Tất cả" },
                { key: "vvip" as CustomerFilter, label: "VVIP (≥40 triệu)" },
                { key: "new" as CustomerFilter, label: "Mới (3 tháng)" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`text-[10px] font-label uppercase tracking-widest px-4 py-2 transition-colors ${
                    filter === tab.key
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:text-primary"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table header */}
          <div className="grid grid-cols-12 px-6 py-4 text-[10px] font-label uppercase tracking-widest text-on-surface-variant opacity-60">
            <div className="col-span-4">Thông tin khách hàng</div>
            <div className="col-span-2">Vai trò</div>
            <div className="col-span-1 text-center">Đơn hàng</div>
            <div className="col-span-2 text-right">Tổng chi tiêu</div>
            <div className="col-span-2 text-right">Ngày đăng ký</div>
            <div className="col-span-1" />
          </div>

          {/* Customer rows */}
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-20 bg-surface-container-lowest animate-pulse rounded-sm"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-on-surface-variant text-sm">
              Không tìm thấy khách hàng nào.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-1">
              {filtered.map((customer) => (
                <div
                  key={customer.id}
                  className="grid grid-cols-12 items-center px-6 py-8 bg-surface-container-lowest hover:bg-surface-container transition-all duration-300 group"
                >
                  <div className="col-span-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                      {(customer.full_name ?? "?")
                        .split(" ")
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join("")
                        .toUpperCase()}
                    </div>
                    <div>
                      <p
                        className="text-lg text-on-surface"
                        style={{ fontFamily: "var(--font-headline)" }}
                      >
                        {customer.full_name ?? "Khách vãng lai"}
                      </p>
                      <p className="text-xs text-on-surface-variant font-light">
                        {customer.phone ?? "—"}
                      </p>
                    </div>
                  </div>

                  <div className="col-span-2">
                    <span
                      className={`text-[10px] font-label uppercase tracking-wider font-bold px-2 py-1 ${
                        customer.role === "admin"
                          ? "bg-primary/10 text-primary"
                          : "bg-surface-container text-on-surface-variant"
                      }`}
                    >
                      {customer.role === "admin" ? "Admin" : "Khách hàng"}
                    </span>
                  </div>

                  <div className="col-span-1 text-center">
                    <p className="text-sm font-medium">{customer.total_orders}</p>
                  </div>

                  <div className="col-span-2 text-right">
                    <p
                      className={`text-md ${
                        customer.total_spend >= 40000000
                          ? "text-secondary font-bold"
                          : "text-on-surface"
                      }`}
                      style={{ fontFamily: "var(--font-headline)" }}
                    >
                      {customer.total_spend > 0
                        ? formatPrice(customer.total_spend)
                        : "—"}
                    </p>
                    {customer.total_spend >= 40000000 && (
                      <span className="text-[9px] text-secondary font-bold uppercase tracking-widest">
                        VVIP
                      </span>
                    )}
                  </div>

                  <div className="col-span-2 text-right">
                    <p className="text-xs text-on-surface-variant">
                      {new Date(customer.created_at).toLocaleDateString(
                        "vi-VN",
                        { day: "2-digit", month: "2-digit", year: "numeric" }
                      )}
                    </p>
                  </div>

                  <div className="col-span-1 text-right">
                    <button className="material-symbols-outlined text-outline group-hover:text-primary transition-colors opacity-0 group-hover:opacity-100">
                      chevron_right
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between pt-12 border-t border-outline-variant/10">
            <p className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant">
              Hiển thị 1 – {filtered.length} trên {total.toLocaleString("vi-VN")} khách hàng
            </p>
          </div>
        </div>

        {/* Weekly Stats Widget */}
        <div className="fixed bottom-12 right-12 w-80 bg-surface-container-lowest p-6 shadow-2xl border border-outline-variant/10">
          <div className="flex justify-between items-start mb-6">
            <h4
              className="text-lg"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              Phân tích nhanh
            </h4>
            <span className="material-symbols-outlined text-primary text-xl">
              trending_up
            </span>
          </div>
          <div className="space-y-4">
            {[
              {
                label: "Tỷ lệ VVIP",
                value: total > 0
                  ? `${Math.round((customers.filter((c) => c.total_spend >= 40000000).length / total) * 100)}%`
                  : "—",
                pct: total > 0
                  ? Math.round(
                      (customers.filter((c) => c.total_spend >= 40000000).length /
                        total) *
                        100
                    )
                  : 0,
                color: "bg-secondary",
              },
              {
                label: "Đã mua hàng",
                value: total > 0
                  ? `${Math.round((activeCount / total) * 100)}%`
                  : "—",
                pct: total > 0 ? Math.round((activeCount / total) * 100) : 0,
                color: "bg-primary",
              },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant">
                    {stat.label}
                  </span>
                  <span className="text-md font-bold text-on-surface">
                    {stat.value}
                  </span>
                </div>
                <div className="w-full bg-surface-container-low h-1 overflow-hidden">
                  <div
                    className={`${stat.color} h-full transition-all duration-700`}
                    style={{ width: `${stat.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
