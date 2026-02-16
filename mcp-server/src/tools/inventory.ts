import type { SupabaseClient } from "@supabase/supabase-js";

export async function searchInventory(
  supabase: SupabaseClient,
  params: {
    query?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    style?: string;
  }
) {
  let q = supabase
    .from("products")
    .select(
      "id, name, slug, price, description, thumbnail_url, style, material, color, stock_quantity"
    )
    .eq("is_available", true);

  if (params.query) {
    q = q.or(
      `name.ilike.%${params.query}%,description.ilike.%${params.query}%`
    );
  }
  if (params.minPrice !== undefined) q = q.gte("price", params.minPrice);
  if (params.maxPrice !== undefined) q = q.lte("price", params.maxPrice);
  if (params.style) q = q.ilike("style", `%${params.style}%`);

  if (params.category) {
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", params.category)
      .single();
    if (cat) q = q.eq("category_id", cat.id);
  }

  const { data, error } = await q.limit(20);

  if (error) throw error;

  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify({ count: data.length, products: data }, null, 2),
      },
    ],
  };
}

export async function getProductDetails(
  supabase: SupabaseClient,
  productId: string
) {
  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(name, slug)")
    .eq("id", productId)
    .single();

  if (error) throw error;

  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}
