import { generateText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  const formData = await req.formData();
  const image = formData.get("image") as File;

  if (!image) {
    return Response.json({ error: "No image provided" }, { status: 400 });
  }

  const arrayBuffer = await image.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");
  const mimeType = image.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif";

  // Use Claude Vision to analyze the furniture image
  const { text } = await generateText({
    model: anthropic("claude-sonnet-4-5-20250929"),
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            image: `data:${mimeType};base64,${base64}`,
          },
          {
            type: "text",
            text: `Analyze this furniture image and extract the following as JSON:
{
  "type": "the type of furniture (e.g., sofa, chair, table, bed, desk, bookshelf)",
  "style": "the design style (e.g., Modern, Scandinavian, Minimalist, Rustic, Bohemian, Mid-Century, Industrial, Coastal, Glam)",
  "color": "the primary color",
  "material": "the primary material if identifiable (e.g., wood, metal, velvet, leather, rattan)"
}
Return ONLY the JSON object, no other text.`,
          },
        ],
      },
    ],
  });

  let analysis: { type?: string; style?: string; color?: string; material?: string };
  try {
    analysis = JSON.parse(text);
  } catch {
    analysis = {};
  }

  // Search for similar products based on the analysis
  let query = supabaseAdmin
    .from("products")
    .select(
      "id, name, slug, price, description, thumbnail_url, style, color, material, images, category:categories(name, slug)"
    )
    .eq("is_available", true);

  if (analysis.style) {
    query = query.ilike("style", `%${analysis.style}%`);
  }
  if (analysis.color) {
    query = query.ilike("color", `%${analysis.color}%`);
  }
  if (analysis.material) {
    query = query.ilike("material", `%${analysis.material}%`);
  }

  const { data: products, error } = await query.limit(12);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  // If strict filters return too few, broaden the search
  if (products.length < 3 && analysis.style) {
    const { data: broadProducts } = await supabaseAdmin
      .from("products")
      .select(
        "id, name, slug, price, description, thumbnail_url, style, color, material, images, category:categories(name, slug)"
      )
      .eq("is_available", true)
      .ilike("style", `%${analysis.style}%`)
      .limit(12);

    return Response.json({
      analysis,
      products: broadProducts ?? products,
    });
  }

  return Response.json({ analysis, products });
}
