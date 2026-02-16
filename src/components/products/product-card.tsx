import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/products/${product.id}`} className="group">
      <div className="overflow-hidden rounded-xl bg-secondary/30">
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={product.thumbnail_url || product.images[0] || "/images/placeholder.jpg"}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </div>
        <div className="p-4">
          {product.category && (
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {product.category.name}
            </p>
          )}
          <h3 className="mt-1 text-base font-semibold group-hover:text-accent transition-colors">
            {product.name}
          </h3>
          <div className="mt-2 flex items-center justify-between">
            <p className="text-lg font-bold">{formatPrice(product.price)}</p>
            {product.style && (
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                {product.style}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
