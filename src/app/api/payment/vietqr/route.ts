import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateVietQR } from "@/lib/payment/vietqr";

/**
 * POST /api/payment/vietqr
 *
 * Creates an order in Supabase and generates a VietQR code.
 * The frontend polls GET /api/orders/{id} to detect payment confirmation.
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
      payment_method: "vietqr",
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

  // 3. Generate VietQR code
  try {
    const qr = await generateVietQR({
      amount: total,
      addInfo: `Thanh toan don hang ${order.order_number ?? order.id.slice(0, 8).toUpperCase()}`,
    });

    return Response.json({
      orderId: order.id,
      orderNumber: order.order_number,
      qrDataURL: qr.qrDataURL,
      qrCode: qr.qrCode,
      bankName: qr.bankName,
      amount: total,
    });
  } catch (err) {
    // Order was created but QR failed — return order ID so frontend can retry
    return Response.json(
      {
        orderId: order.id,
        error: `QR generation failed: ${(err as Error).message}. Order was created.`,
      },
      { status: 207 }
    );
  }
}
