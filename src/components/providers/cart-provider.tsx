"use client";

import { createContext, useContext, useCallback, useEffect, useState } from "react";
import { useSupabase } from "./supabase-provider";
import type { CartItem } from "@/types/cart";

interface CartContext {
  items: CartItem[];
  itemCount: number;
  total: number;
  isLoading: boolean;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  refreshCart: () => Promise<void>;
}

const Context = createContext<CartContext | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { supabase, user } = useSupabase();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }

    setIsLoading(true);
    try {
      const { data: cart } = await supabase
        .from("carts")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (!cart) {
        setItems([]);
        return;
      }

      const { data: cartItems } = await supabase
        .from("cart_items")
        .select(
          `
          id,
          product_id,
          quantity,
          product:products (
            id, name, slug, price, thumbnail_url, images, stock_quantity
          )
        `
        )
        .eq("cart_id", cart.id);

      if (cartItems) {
        setItems(
          cartItems.map((item) => ({
            id: item.id,
            product_id: item.product_id,
            quantity: item.quantity,
            product: item.product as unknown as CartItem["product"],
          }))
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [supabase, user]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addItem = async (productId: string, quantity = 1) => {
    if (!user) return;

    // Get or create cart
    let { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (!cart) {
      const { data: newCart } = await supabase
        .from("carts")
        .insert({ user_id: user.id })
        .select("id")
        .single();
      cart = newCart;
    }

    if (!cart) return;

    // Check if item already in cart
    const existing = items.find((i) => i.product_id === productId);
    if (existing) {
      await supabase
        .from("cart_items")
        .update({ quantity: existing.quantity + quantity })
        .eq("id", existing.id);
    } else {
      await supabase.from("cart_items").insert({
        cart_id: cart.id,
        product_id: productId,
        quantity,
      });
    }

    await refreshCart();
  };

  const removeItem = async (productId: string) => {
    const item = items.find((i) => i.product_id === productId);
    if (!item) return;

    await supabase.from("cart_items").delete().eq("id", item.id);
    await refreshCart();
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeItem(productId);
      return;
    }

    const item = items.find((i) => i.product_id === productId);
    if (!item) return;

    await supabase
      .from("cart_items")
      .update({ quantity })
      .eq("id", item.id);
    await refreshCart();
  };

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Context.Provider
      value={{
        items,
        itemCount,
        total,
        isLoading,
        addItem,
        removeItem,
        updateQuantity,
        refreshCart,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useCart() {
  const context = useContext(Context);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
