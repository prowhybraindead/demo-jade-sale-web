import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createMoMoPayment } from "@/lib/payment/momo";

/**
 * POST /api/payment/momo
 *
 * Creates an order in Supabase and initiates a MoMo payment.
 * Returns payUrl to redirect the customer to MoMo app/web.
 * MoMo will call /api/payment/momo/webhook when payment is confirmed.
 */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const body = await request.json();

  const {
    customer_name,
    customer_phone,
    customer_email,
    shipping_address,
    shipping_method,
    shipping_fee,
    subtotal,
    total,
    items,
    notes,
  } = body;

  if (!customer_name || !customer_email || !items?.length) {
    return Response.json(
      { error: "Thiếu thông tin đơn hàng" },
      { status: 400 }
    );
  }

  // 1. Create order with pending payment status
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_name,
      customer_phone,
      customer_email,
      shipping_address,
      shipping_method: shipping_method ?? "standard",
      shipping_fee: shipping_fee ?? 0,
      subtotal,
      total,
      payment_method: "momo",
      payment_status: "pending",
      shipping_status: "pending",
      notes,
    })
    .select()
    .single();

  if (orderError) {
    return Response.json({ error: orderError.message }, { status: 500 });
  }

  // 2. Insert order items
  const orderItems = items.map((item: {
    product_id: string;
    product_name: string;
    product_image?: string;
    size?: string;
    quantity: number;
    unit_price: number;
    total_price: number;
  }) => ({
    order_id: order.id,
    product_id: item.product_id,
    product_name: item.product_name,
    product_image: item.product_image,
    size: item.size,
    quantity: item.quantity,
    unit_price: item.unit_price,
    total_price: item.total_price,
  }));

  await supabase.from("order_items").insert(orderItems);

  // 3. Initiate MoMo payment
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const orderRef = order.order_number ?? order.id.slice(0, 8).toUpperCase();

  try {
    const momo = await createMoMoPayment({
      orderId: order.id,
      amount: total,
      orderInfo: `Thanh toan don hang ${orderRef} - The Jade Narrative`,
      redirectUrl: `${appUrl}/checkout/success?orderId=${order.id}`,
      ipnUrl: `${appUrl}/api/payment/momo/webhook`,
    });

    return Response.json({
      orderId: order.id,
      orderNumber: order.order_number,
      payUrl: momo.payUrl,
      shortLink: momo.shortLink,
      deeplink: momo.deeplink,
      amount: total,
    });
  } catch (err) {
    // Order was created but MoMo initiation failed — return order ID so frontend can retry or use another method
    return Response.json(
      {
        orderId: order.id,
        error: `MoMo initiation failed: ${(err as Error).message}. Order was created.`,
      },
      { status: 207 }
    );
  }
}
