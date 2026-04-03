import { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verifyMoMoIPN } from "@/lib/payment/momo";

/**
 * POST /api/payment/momo/webhook
 *
 * MoMo IPN (Instant Payment Notification) handler.
 * MoMo calls this URL after a payment is confirmed or fails.
 * We verify the HMAC-SHA256 signature, then update the order status.
 *
 * MoMo resultCode 0 = success (payment confirmed)
 * MoMo resultCode != 0 = failure
 */
export async function POST(request: NextRequest) {
  let body: Record<string, string>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Verify HMAC-SHA256 signature
  if (!verifyMoMoIPN(body)) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  const { orderId, resultCode, transId, message } = body;

  if (!orderId) {
    return Response.json({ error: "Missing orderId" }, { status: 400 });
  }

  // Use admin client to bypass RLS — webhooks have no user session
  const supabase = createAdminClient();

  if (resultCode === "0") {
    // Payment confirmed — mark as paid
    const { error } = await supabase
      .from("orders")
      .update({
        payment_status: "paid",
        payment_reference: transId ?? null,
        shipping_status: "confirmed",
      })
      .eq("id", orderId);

    if (error) {
      console.error("[MoMo webhook] Failed to update order:", error.message);
      return Response.json({ error: "DB update failed" }, { status: 500 });
    }

    console.log(`[MoMo webhook] Order ${orderId} marked as paid. transId=${transId}`);
    return Response.json({ resultCode: 0, message: "OK" });
  } else {
    // Payment failed
    const { error } = await supabase
      .from("orders")
      .update({ payment_status: "failed" })
      .eq("id", orderId);

    if (error) {
      console.error("[MoMo webhook] Failed to update order:", error.message);
    }

    console.log(`[MoMo webhook] Order ${orderId} payment failed. code=${resultCode} msg=${message}`);
    return Response.json({ resultCode: 0, message: "Acknowledged" });
  }
}
