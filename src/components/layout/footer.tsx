import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-accent" />
              <span className="text-lg font-bold">FurniAI</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              AI-powered furniture shopping. Find your perfect piece with
              intelligent search and personalized recommendations.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h3 className="mb-4 text-sm font-semibold">Shop</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/products" className="hover:text-primary transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories/living-room" className="hover:text-primary transition-colors">
                  Living Room
                </Link>
              </li>
              <li>
                <Link href="/categories/bedroom" className="hover:text-primary transition-colors">
                  Bedroom
                </Link>
              </li>
              <li>
                <Link href="/categories/dining" className="hover:text-primary transition-colors">
                  Dining
                </Link>
              </li>
            </ul>
          </div>

          {/* AI Features */}
          <div>
            <h3 className="mb-4 text-sm font-semibold">AI Features</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/image-search" className="hover:text-primary transition-colors">
                  Image Search
                </Link>
              </li>
              <li>
                <span className="cursor-default">AI Shopping Assistant</span>
              </li>
              <li>
                <span className="cursor-default">Smart Recommendations</span>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="mb-4 text-sm font-semibold">Account</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/login" className="hover:text-primary transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-primary transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="hover:text-primary transition-colors">
                  Order History
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>Built with Next.js, Supabase, Vercel AI SDK & MCP</p>
        </div>
      </div>
    </footer>
  );
}
