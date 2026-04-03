import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const category = searchParams.get("category");
  const element = searchParams.get("feng_shui_element");
  const color = searchParams.get("color");
  const minPrice = searchParams.get("min_price");
  const maxPrice = searchParams.get("max_price");
  const sort = searchParams.get("sort") ?? "newest";
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "12");
  const featured = searchParams.get("featured");

  let query = supabase
    .from("products")
    .select("*, category:categories(id,name,slug)", { count: "exact" })
    .eq("is_active", true);

  if (category) query = query.eq("categories.slug", category);
  if (element) query = query.eq("feng_shui_element", element);
  if (color) query = query.eq("color", color);
  if (minPrice) query = query.gte("price", parseInt(minPrice));
  if (maxPrice) query = query.lte("price", parseInt(maxPrice));
  if (featured === "true") query = query.eq("is_featured", true);

  switch (sort) {
    case "price_asc":
      query = query.order("price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("price", { ascending: false });
      break;
    case "newest":
    default:
      query = query.order("created_at", { ascending: false });
      break;
  }

  query = query.range((page - 1) * limit, page * limit - 1);

  const { data, error, count } = await query;

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({
    data,
    total: count,
    page,
    limit,
    pages: Math.ceil((count ?? 0) / limit),
  });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const body = await request.json();

  const { data, error } = await supabase
    .from("products")
    .insert({
      name: body.name,
      slug: body.slug,
      description: body.description,
      price: body.price,
      category_id: body.category_id,
      images: body.images ?? [],
      feng_shui_element: body.feng_shui_element,
      color: body.color,
      size_options: body.size_options ?? ["S", "M", "L"],
      stock: body.stock ?? 0,
      sku: body.sku,
      is_active: body.is_active ?? true,
      is_featured: body.is_featured ?? false,
      certification: body.certification,
    })
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json(data, { status: 201 });
}
