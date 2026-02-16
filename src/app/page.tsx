import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, Search, MessageCircle } from "lucide-react";
import { getFeaturedProducts, getCategories } from "@/actions/products";
import { ProductCard } from "@/components/products/product-card";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    getFeaturedProducts(8),
    getCategories(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-secondary py-20 sm:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-1.5 text-sm font-medium text-accent-foreground">
                <Sparkles className="h-4 w-4 text-accent" />
                AI-Powered Shopping
              </div>
              <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
                Furniture that fits{" "}
                <span className="text-accent">your style</span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground">
                Discover curated furniture with the help of AI. Get personalized
                recommendations, search by image, and chat with our AI
                assistant to find the perfect piece for your home.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  Shop Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/image-search"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-6 py-3 text-sm font-medium hover:bg-muted transition-colors"
                >
                  <Search className="h-4 w-4" />
                  Try AI Image Search
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* AI Features */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold">Shop Smarter with AI</h2>
              <p className="mt-3 text-muted-foreground">
                Three powerful AI features to enhance your shopping experience
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              <div className="rounded-2xl border border-border p-8 text-center hover:shadow-lg transition-shadow">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                  <MessageCircle className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold">AI Chat Assistant</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Chat with our AI to find products, get recommendations, and
                  manage your cart hands-free
                </p>
              </div>
              <div className="rounded-2xl border border-border p-8 text-center hover:shadow-lg transition-shadow">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                  <Search className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold">Image Search</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Upload a photo of furniture you love and find similar items in
                  our catalog instantly
                </p>
              </div>
              <div className="rounded-2xl border border-border p-8 text-center hover:shadow-lg transition-shadow">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                  <Sparkles className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold">Smart Recommendations</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Get personalized suggestions based on your style preferences,
                  budget, and browsing history
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section className="bg-secondary/30 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold">Featured Products</h2>
              <Link
                href="/products"
                className="inline-flex items-center gap-1 text-sm font-medium text-accent-foreground hover:underline"
              >
                View All <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product as any} />
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold mb-8">Shop by Room</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="group relative overflow-hidden rounded-2xl bg-secondary p-8 hover:shadow-lg transition-all"
                >
                  <h3 className="text-xl font-semibold group-hover:text-accent transition-colors">
                    {category.name}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {category.description}
                  </p>
                  <ArrowRight className="mt-4 h-5 w-5 text-muted-foreground group-hover:text-accent group-hover:translate-x-1 transition-all" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
