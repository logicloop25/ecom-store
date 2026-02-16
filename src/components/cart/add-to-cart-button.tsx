"use client";

import { useState } from "react";
import { ShoppingCart, Check } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useSupabase } from "@/components/providers/supabase-provider";
import Link from "next/link";

interface AddToCartButtonProps {
  productId: string;
}

export function AddToCartButton({ productId }: AddToCartButtonProps) {
  const { addItem } = useCart();
  const { user } = useSupabase();
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  if (!user) {
    return (
      <Link
        href="/login"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        <ShoppingCart className="h-5 w-5" />
        Sign in to Add to Cart
      </Link>
    );
  }

  const handleAdd = async () => {
    setIsAdding(true);
    try {
      await addItem(productId);
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2000);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <button
      onClick={handleAdd}
      disabled={isAdding}
      className={`flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-medium transition-all ${
        isAdded
          ? "bg-green-600 text-white"
          : "bg-primary text-primary-foreground hover:bg-primary/90"
      } disabled:opacity-50`}
    >
      {isAdded ? (
        <>
          <Check className="h-5 w-5" />
          Added to Cart
        </>
      ) : (
        <>
          <ShoppingCart className="h-5 w-5" />
          {isAdding ? "Adding..." : "Add to Cart"}
        </>
      )}
    </button>
  );
}
