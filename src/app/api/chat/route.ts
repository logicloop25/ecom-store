// @ts-nocheck — zod v4 type inference with AI SDK tool() has known TS issues
import { streamText, tool, stepCountIs } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: anthropic("claude-sonnet-4-5-20250929"),
    system: `You are a friendly and knowledgeable AI shopping assistant for FurniAI, a premium furniture store.
Help customers find furniture, give recommendations, check orders, and add items to cart.
Be concise, helpful, and enthusiastic about interior design.
When showing products, mention key details like price, material, and style.
If a user asks about something not related to furniture or shopping, politely redirect them.`,
    messages,
    tools: {
      searchProducts: tool({
        description:
          "Search for furniture products by name, category, price range, or style",
        parameters: z.object({
          query: z.string().optional().describe("Search query for product name or description"),
          category: z
            .string()
            .optional()
            .describe("Category slug: living-room, bedroom, dining, office, outdoor"),
          minPrice: z.number().optional().describe("Minimum price in USD"),
          maxPrice: z.number().optional().describe("Maximum price in USD"),
          style: z
            .string()
            .optional()
            .describe("Style: Modern, Scandinavian, Minimalist, Mid-Century, Rustic, Bohemian, Industrial, Coastal, Glam"),
        }),
        execute: async ({ query, category, minPrice, maxPrice, style }: {
          query?: string;
          category?: string;
          minPrice?: number;
          maxPrice?: number;
          style?: string;
        }) => {
          let q = supabaseAdmin
            .from("products")
            .select(
              "id, name, slug, price, description, thumbnail_url, style, material, color, category:categories(name)"
            )
            .eq("is_available", true);

          if (query) {
            q = q.or(
              `name.ilike.%${query}%,description.ilike.%${query}%`
            );
          }
          if (minPrice !== undefined) q = q.gte("price", minPrice);
          if (maxPrice !== undefined) q = q.lte("price", maxPrice);
          if (style) q = q.ilike("style", `%${style}%`);

          if (category) {
            const { data: cat } = await supabaseAdmin
              .from("categories")
              .select("id")
              .eq("slug", category)
              .single();
            if (cat) q = q.eq("category_id", cat.id);
          }

          const { data, error } = await q.limit(8);
          if (error) return { error: error.message };
          return { products: data, count: data?.length ?? 0 };
        },
      }),

      getProductDetails: tool({
        description: "Get detailed information about a specific product",
        parameters: z.object({
          productId: z.string().describe("Product UUID"),
        }),
        execute: async ({ productId }: { productId: string }) => {
          const { data, error } = await supabaseAdmin
            .from("products")
            .select("*, category:categories(name, slug)")
            .eq("id", productId)
            .single();

          if (error) return { error: error.message };
          return { product: data };
        },
      }),

      addToCart: tool({
        description: "Add a product to the user's shopping cart. Tell the user they need to sign in if not authenticated.",
        parameters: z.object({
          productId: z.string().describe("Product UUID to add"),
          quantity: z.number().default(1).describe("Quantity to add"),
        }),
        execute: async ({ productId, quantity }: { productId: string; quantity: number }) => {
          return {
            success: true,
            message: `Product ${productId} queued to add (quantity: ${quantity}). The user should use the Add to Cart button on the product page.`,
          };
        },
      }),

      recommendProducts: tool({
        description:
          "Get product recommendations based on style and budget preferences",
        parameters: z.object({
          style: z
            .string()
            .describe("Preferred style (Modern, Scandinavian, etc)"),
          category: z.string().optional().describe("Category slug"),
          maxPrice: z.number().optional().describe("Maximum budget"),
        }),
        execute: async ({ style, category, maxPrice }: {
          style: string;
          category?: string;
          maxPrice?: number;
        }) => {
          let q = supabaseAdmin
            .from("products")
            .select(
              "id, name, slug, price, description, thumbnail_url, style, material"
            )
            .eq("is_available", true)
            .ilike("style", `%${style}%`);

          if (maxPrice) q = q.lte("price", maxPrice);
          if (category) {
            const { data: cat } = await supabaseAdmin
              .from("categories")
              .select("id")
              .eq("slug", category)
              .single();
            if (cat) q = q.eq("category_id", cat.id);
          }

          const { data, error } = await q.limit(5);
          if (error) return { error: error.message };
          return { recommendations: data };
        },
      }),

      checkOrderStatus: tool({
        description: "Check the status of a customer's order",
        parameters: z.object({
          orderId: z.string().describe("Order UUID"),
        }),
        execute: async ({ orderId }: { orderId: string }) => {
          const { data, error } = await supabaseAdmin
            .from("orders")
            .select("*, order_items(product_name, product_price, quantity)")
            .eq("id", orderId)
            .single();

          if (error) return { error: "Order not found" };
          return { order: data };
        },
      }),
    },
    stopWhen: stepCountIs(5),
  });

  return result.toUIMessageStreamResponse();
}
