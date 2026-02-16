import type { SupabaseClient } from "@supabase/supabase-js";

export async function addToCart(
  supabase: SupabaseClient,
  userId: string,
  productId: string,
  quantity: number
) {
  let { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", userId)
    .single();

  if (!cart) {
    const { data: newCart, error: cartError } = await supabase
      .from("carts")
      .insert({ user_id: userId })
      .select("id")
      .single();
    if (cartError) throw cartError;
    cart = newCart;
  }

  const { error } = await supabase.from("cart_items").upsert({
    cart_id: cart!.id,
    product_id: productId,
    quantity,
  });

  if (error) throw error;

  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify({ success: true, message: "Product added to cart" }),
      },
    ],
  };
}

export async function removeFromCart(
  supabase: SupabaseClient,
  userId: string,
  productId: string
) {
  const { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", userId)
    .single();

  if (!cart) throw new Error("Cart not found");

  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("cart_id", cart.id)
    .eq("product_id", productId);

  if (error) throw error;

  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify({
          success: true,
          message: "Product removed from cart",
        }),
      },
    ],
  };
}
