import { createAdminClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/admin";

/**
 * GET /api/admin/stats
 *
 * Returns KPI data for the admin dashboard.
 * Compares current 30-day period vs previous 30-day period.
 */
export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const supabase = createAdminClient();

  const now = new Date();
  const d30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const d60 = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString();

  // Run all queries in parallel
  const [
    { data: allPaidOrders },
    { data: curOrders },
    { data: prevOrders },
    { count: totalCustomers },
  ] = await Promise.all([
    // All-time total revenue (paid only)
    supabase.from("orders").select("total").eq("payment_status", "paid"),
    // Current period (last 30 days)
    supabase
      .from("orders")
      .select("total, payment_status")
      .gte("created_at", d30),
    // Previous period (30–60 days ago)
    supabase
      .from("orders")
      .select("total, payment_status")
      .gte("created_at", d60)
      .lt("created_at", d30),
    // Total customers
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true }),
  ]);

  const totalRevenue = (allPaidOrders ?? []).reduce((s, o) => s + o.total, 0);

  const curPaid = (curOrders ?? []).filter((o) => o.payment_status === "paid");
  const prevPaid = (prevOrders ?? []).filter((o) => o.payment_status === "paid");

  const curRevenue = curPaid.reduce((s, o) => s + o.total, 0);
  const prevRevenue = prevPaid.reduce((s, o) => s + o.total, 0);

  const newOrders = (curOrders ?? []).length;
  const prevNewOrders = (prevOrders ?? []).length;

  const aov = curPaid.length > 0 ? Math.round(curRevenue / curPaid.length) : 0;
  const prevAov = prevPaid.length > 0 ? Math.round(prevRevenue / prevPaid.length) : 0;

  function pctChange(cur: number, prev: number) {
    if (prev === 0) return cur > 0 ? 100 : 0;
    return Math.round(((cur - prev) / prev) * 1000) / 10;
  }

  return Response.json({
    total_revenue: totalRevenue,
    new_orders: newOrders,
    total_customers: totalCustomers ?? 0,
    average_order_value: aov,
    revenue_change_pct: pctChange(curRevenue, prevRevenue),
    orders_change_pct: pctChange(newOrders, prevNewOrders),
    aov_change_pct: pctChange(aov, prevAov),
  });
}
