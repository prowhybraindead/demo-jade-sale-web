import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const status = searchParams.get("shipping_status");
  const paymentStatus = searchParams.get("payment_status");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");

  let query = supabase
    .from("orders")
    .select("*, order_items(*, product:products(id,name,images))", {
      count: "exact",
    })
    .order("created_at", { ascending: false });

  if (status) query = query.eq("shipping_status", status);
  if (paymentStatus) query = query.eq("payment_status", paymentStatus);

  query = query.range((page - 1) * limit, page * limit - 1);

  const { data, error, count } = await query;
  if (error) return Response.json({ error: error.message }, { status: 500 });

  return Response.json({ data, total: count, page, limit });
}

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
    payment_method,
    items,
    notes,
  } = body;

  // Validate required fields
  if (
    !customer_name ||
    !customer_phone ||
    !customer_email ||
    !shipping_address ||
    !items?.length
  ) {
    return Response.json({ error: "Thiếu thông tin đơn hàng" }, { status: 400 });
  }

  // Validate stock for all items
  for (const item of items) {
    const { data: product } = await supabase
      .from("products")
      .select("stock, price, name")
      .eq("id", item.product_id)
      .single();

    if (!product) {
      return Response.json(
        { error: `Sản phẩm ${item.product_id} không tồn tại` },
        { status: 400 }
      );
    }

    if (product.stock < item.quantity) {
      return Response.json(
        { error: `Sản phẩm "${product.name}" không đủ hàng trong kho` },
        { status: 400 }
      );
    }
  }

  // Create order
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
      payment_method: payment_method ?? "vietqr",
      payment_status: "pending",
      shipping_status: "pending",
      notes,
    })
    .select()
    .single();

  if (orderError) {
    return Response.json({ error: orderError.message }, { status: 500 });
  }

  // Insert order items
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

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(orderItems);

  if (itemsError) {
    // Rollback order
    await supabase.from("orders").delete().eq("id", order.id);
    return Response.json({ error: itemsError.message }, { status: 500 });
  }

  // Decrement stock
  for (const item of items) {
    await supabase.rpc("decrement_stock", {
      product_id: item.product_id,
      qty: item.quantity,
    });
  }

  return Response.json(order, { status: 201 });
}
