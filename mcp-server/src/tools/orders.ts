import type { SupabaseClient } from "@supabase/supabase-js";

export async function getOrderStatus(
  supabase: SupabaseClient,
  orderId: string
) {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(product_name, product_price, quantity)")
    .eq("id", orderId)
    .single();

  if (error) throw error;

  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}
