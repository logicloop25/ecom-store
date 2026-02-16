import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { getSupabaseClient } from "./supabase.js";
import { searchInventory, getProductDetails } from "./tools/inventory.js";
import { addToCart, removeFromCart } from "./tools/cart.js";
import { getOrderStatus } from "./tools/orders.js";
import { getSimilarProducts } from "./tools/recommendations.js";

const supabase = getSupabaseClient();

const server = new Server(
  {
    name: "furniture-store-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "inventory_search",
      description:
        "Search furniture inventory by name, category, price range, or style",
      inputSchema: {
        type: "object" as const,
        properties: {
          query: { type: "string", description: "Search query" },
          category: {
            type: "string",
            description:
              "Category slug: living-room, bedroom, dining, office, outdoor",
          },
          minPrice: { type: "number", description: "Minimum price" },
          maxPrice: { type: "number", description: "Maximum price" },
          style: { type: "string", description: "Style filter" },
        },
      },
    },
    {
      name: "inventory_details",
      description: "Get detailed product information by ID",
      inputSchema: {
        type: "object" as const,
        properties: {
          productId: { type: "string", description: "Product UUID" },
        },
        required: ["productId"],
      },
    },
    {
      name: "cart_add",
      description: "Add a product to a user's cart",
      inputSchema: {
        type: "object" as const,
        properties: {
          userId: { type: "string", description: "User UUID" },
          productId: { type: "string", description: "Product UUID" },
          quantity: { type: "number", description: "Quantity", default: 1 },
        },
        required: ["userId", "productId"],
      },
    },
    {
      name: "cart_remove",
      description: "Remove a product from a user's cart",
      inputSchema: {
        type: "object" as const,
        properties: {
          userId: { type: "string", description: "User UUID" },
          productId: { type: "string", description: "Product UUID" },
        },
        required: ["userId", "productId"],
      },
    },
    {
      name: "orders_status",
      description: "Check order status by order ID",
      inputSchema: {
        type: "object" as const,
        properties: {
          orderId: { type: "string", description: "Order UUID" },
        },
        required: ["orderId"],
      },
    },
    {
      name: "recommendations_similar",
      description: "Get similar product recommendations based on a product ID",
      inputSchema: {
        type: "object" as const,
        properties: {
          productId: { type: "string", description: "Reference product UUID" },
          limit: {
            type: "number",
            description: "Max results (default 5)",
            default: 5,
          },
        },
        required: ["productId"],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "inventory_search":
        return await searchInventory(supabase, args as any);

      case "inventory_details":
        return await getProductDetails(supabase, (args as any).productId);

      case "cart_add":
        return await addToCart(
          supabase,
          (args as any).userId,
          (args as any).productId,
          (args as any).quantity || 1
        );

      case "cart_remove":
        return await removeFromCart(
          supabase,
          (args as any).userId,
          (args as any).productId
        );

      case "orders_status":
        return await getOrderStatus(supabase, (args as any).orderId);

      case "recommendations_similar":
        return await getSimilarProducts(
          supabase,
          (args as any).productId,
          (args as any).limit || 5
        );

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: "text" as const,
          text: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
        },
      ],
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Furniture Store MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
