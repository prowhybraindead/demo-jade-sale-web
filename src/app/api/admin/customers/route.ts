import { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/admin";

/**
 * GET /api/admin/customers
 *
 * Returns all customer profiles with their order statistics.
 * Requires service role key (admin client) to bypass RLS on profiles.
 */
export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const supabase = createAdminClient();
  const { searchParams } = new URL(request.url);

  const search = searchParams.get("search") ?? "";
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");

  // Get profiles with order stats aggregated
  let query = supabase
    .from("profiles")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (search) {
    query = query.or(
      `full_name.ilike.%${search}%,phone.ilike.%${search}%`
    );
  }

  const { data: profiles, error, count } = await query;

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  if (!profiles || profiles.length === 0) {
    return Response.json({ data: [], total: 0, page, limit });
  }

  // For each profile, fetch their order summary
  const profileIds = profiles.map((p) => p.id);

  const { data: orderStats } = await supabase
    .from("orders")
    .select("user_id, total, payment_status")
    .in("user_id", profileIds);

  // Aggregate per user
  const statsMap: Record<
    string,
    { total_orders: number; total_spend: number }
  > = {};

  for (const order of orderStats ?? []) {
    if (!order.user_id) continue;
    if (!statsMap[order.user_id]) {
      statsMap[order.user_id] = { total_orders: 0, total_spend: 0 };
    }
    statsMap[order.user_id].total_orders += 1;
    if (order.payment_status === "paid") {
      statsMap[order.user_id].total_spend += order.total;
    }
  }

  const data = profiles.map((profile) => ({
    ...profile,
    total_orders: statsMap[profile.id]?.total_orders ?? 0,
    total_spend: statsMap[profile.id]?.total_spend ?? 0,
  }));

  return Response.json({ data, total: count, page, limit });
}
