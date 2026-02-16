import type { SupabaseClient } from "@supabase/supabase-js";

export async function getSimilarProducts(
  supabase: SupabaseClient,
  productId: string,
  limit: number
) {
  // Get the reference product
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("style, category_id, color, material")
    .eq("id", productId)
    .single();

  if (productError) throw productError;

  // Find similar products by style and category
  let q = supabase
    .from("products")
    .select("id, name, slug, price, description, thumbnail_url, style, material, color")
    .eq("is_available", true)
    .neq("id", productId);

  if (product.style) {
    q = q.ilike("style", `%${product.style}%`);
  }
  if (product.category_id) {
    q = q.eq("category_id", product.category_id);
  }

  const { data, error } = await q.limit(limit);

  if (error) throw error;

  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(
          { referenceProductId: productId, similar: data },
          null,
          2
        ),
      },
    ],
  };
}
