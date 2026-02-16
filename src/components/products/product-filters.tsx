"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

const styles = [
  "Modern",
  "Scandinavian",
  "Minimalist",
  "Mid-Century",
  "Rustic",
  "Bohemian",
  "Industrial",
  "Coastal",
  "Glam",
];

const priceRanges = [
  { label: "Under $300", min: 0, max: 300 },
  { label: "$300 - $600", min: 300, max: 600 },
  { label: "$600 - $1,000", min: 600, max: 1000 },
  { label: "$1,000 - $2,000", min: 1000, max: 2000 },
  { label: "Over $2,000", min: 2000, max: undefined },
];

const categories = [
  { label: "All", slug: "" },
  { label: "Living Room", slug: "living-room" },
  { label: "Bedroom", slug: "bedroom" },
  { label: "Dining", slug: "dining" },
  { label: "Office", slug: "office" },
  { label: "Outdoor", slug: "outdoor" },
];

export function ProductFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "";
  const currentStyle = searchParams.get("style") || "";
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`/products?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearFilters = () => {
    router.push("/products");
  };

  const hasFilters = currentCategory || currentStyle || currentMinPrice || currentMaxPrice;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Filters</h2>
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-accent hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Category */}
      <div>
        <h3 className="mb-3 text-sm font-medium">Category</h3>
        <div className="space-y-2">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => updateFilter("category", cat.slug)}
              className={`block w-full text-left rounded-lg px-3 py-1.5 text-sm transition-colors ${
                currentCategory === cat.slug
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="mb-3 text-sm font-medium">Price Range</h3>
        <div className="space-y-2">
          {priceRanges.map((range) => {
            const isActive =
              currentMinPrice === String(range.min) &&
              (range.max ? currentMaxPrice === String(range.max) : !currentMaxPrice);
            return (
              <button
                key={range.label}
                onClick={() => {
                  const params = new URLSearchParams(searchParams.toString());
                  if (isActive) {
                    params.delete("minPrice");
                    params.delete("maxPrice");
                  } else {
                    params.set("minPrice", String(range.min));
                    if (range.max) {
                      params.set("maxPrice", String(range.max));
                    } else {
                      params.delete("maxPrice");
                    }
                  }
                  router.push(`/products?${params.toString()}`);
                }}
                className={`block w-full text-left rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Style */}
      <div>
        <h3 className="mb-3 text-sm font-medium">Style</h3>
        <div className="flex flex-wrap gap-2">
          {styles.map((style) => (
            <button
              key={style}
              onClick={() =>
                updateFilter(
                  "style",
                  currentStyle === style ? "" : style
                )
              }
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                currentStyle === style
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
