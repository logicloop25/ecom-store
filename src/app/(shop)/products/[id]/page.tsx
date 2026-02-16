import Image from "next/image";
import { notFound } from "next/navigation";
import { getProductById } from "@/actions/products";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { formatPrice } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ProductDimensions } from "@/types/product";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const dimensions = product.dimensions as ProductDimensions | null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/products"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      <div className="grid gap-12 md:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-secondary">
            <Image
              src={
                product.thumbnail_url ||
                product.images[0] ||
                "/images/placeholder.jpg"
              }
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.slice(0, 4).map((image: string, i: number) => (
                <div
                  key={i}
                  className="relative aspect-square overflow-hidden rounded-lg bg-secondary"
                >
                  <Image
                    src={image}
                    alt={`${product.name} view ${i + 1}`}
                    fill
                    className="object-cover"
                    sizes="25vw"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          {product.category && (
            <Link
              href={`/categories/${(product.category as any).slug}`}
              className="text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-accent transition-colors"
            >
              {(product.category as any).name}
            </Link>
          )}
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-4 text-3xl font-semibold">
            {formatPrice(product.price)}
          </p>

          <p className="mt-6 text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          {/* Specifications */}
          <div className="mt-8 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider">
              Specifications
            </h3>
            <dl className="divide-y divide-border">
              {product.material && (
                <div className="flex justify-between py-3">
                  <dt className="text-sm text-muted-foreground">Material</dt>
                  <dd className="text-sm font-medium">{product.material}</dd>
                </div>
              )}
              {dimensions && (
                <div className="flex justify-between py-3">
                  <dt className="text-sm text-muted-foreground">Dimensions</dt>
                  <dd className="text-sm font-medium">
                    {dimensions.width}W x {dimensions.height}H x{" "}
                    {dimensions.depth}D {dimensions.unit}
                  </dd>
                </div>
              )}
              {product.color && (
                <div className="flex justify-between py-3">
                  <dt className="text-sm text-muted-foreground">Color</dt>
                  <dd className="text-sm font-medium">{product.color}</dd>
                </div>
              )}
              {product.style && (
                <div className="flex justify-between py-3">
                  <dt className="text-sm text-muted-foreground">Style</dt>
                  <dd className="text-sm font-medium">{product.style}</dd>
                </div>
              )}
              <div className="flex justify-between py-3">
                <dt className="text-sm text-muted-foreground">Availability</dt>
                <dd className="text-sm font-medium">
                  {product.stock_quantity > 0 ? (
                    <span className="text-green-600">
                      In Stock ({product.stock_quantity} available)
                    </span>
                  ) : (
                    <span className="text-red-600">Out of Stock</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {/* Add to Cart */}
          <div className="mt-8">
            <AddToCartButton productId={product.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
