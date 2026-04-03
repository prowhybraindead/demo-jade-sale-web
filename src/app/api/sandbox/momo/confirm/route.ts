import { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * POST /api/sandbox/momo/confirm
 *
 * Called by the MoMo sandbox page when user clicks "Xác nhận thanh toán".
 * Marks the order as paid — simulates what the real MoMo webhook does.
 *
 * Only available when MOMO_PARTNER_CODE is not set (sandbox mode).
 * Returns 403 in production to prevent misuse.
 */
export async function POST(request: NextRequest) {
  // Refuse to run in production
  if (process.env.MOMO_PARTNER_CODE) {
    return Response.json(
      { error: "Sandbox endpoint is disabled in production" },
      { status: 403 }
    );
  }

  const { orderId } = await request.json();

  if (!orderId) {
    return Response.json({ error: "Missing orderId" }, { status: 400 });
  }

  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("orders")
    .update({
      payment_status: "paid",
      payment_reference: `SANDBOX-${Date.now()}`,
      shipping_status: "confirmed",
    })
    .eq("id", orderId)
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ success: true, order: data });
}
