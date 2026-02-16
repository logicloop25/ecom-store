"use client";

import type { UIMessage } from "ai";
import { User, Sparkles } from "lucide-react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

interface ChatMessageProps {
  message: UIMessage;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/10">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
        </div>
      )}
      <div className="max-w-[85%] space-y-2">
        {message.parts.map((part, i) => {
          if (part.type === "text" && part.text) {
            return (
              <div
                key={i}
                className={`rounded-xl px-3.5 py-2.5 text-sm ${
                  isUser
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                <p className="whitespace-pre-wrap">{part.text}</p>
              </div>
            );
          }

          if (part.type === "tool-invocation") {
            if (part.state !== "output-available") return null;

            const result = part.output as Record<string, unknown>;

            // Product search results
            if ("products" in result && Array.isArray(result.products)) {
              return (
                <div key={i} className="space-y-2">
                  {(result.products as any[]).slice(0, 4).map((product) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.id}`}
                      className="flex gap-3 rounded-lg border border-border p-2 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-accent font-semibold">
                          {formatPrice(product.price)}
                        </p>
                        {product.style && (
                          <span className="text-[10px] text-muted-foreground">
                            {product.style}
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              );
            }

            // Recommendations
            if (
              "recommendations" in result &&
              Array.isArray(result.recommendations)
            ) {
              return (
                <div key={i} className="space-y-2">
                  {(result.recommendations as any[]).map((product) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.id}`}
                      className="flex gap-3 rounded-lg border border-border p-2 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-accent font-semibold">
                          {formatPrice(product.price)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              );
            }

            // Cart success
            if ("success" in result && result.success) {
              return (
                <div
                  key={i}
                  className="rounded-lg bg-green-50 p-2 text-xs text-green-700"
                >
                  {(result.message as string) || "Done!"}
                </div>
              );
            }

            // Error
            if ("error" in result) {
              return (
                <div
                  key={i}
                  className="rounded-lg bg-red-50 p-2 text-xs text-red-600"
                >
                  {result.error as string}
                </div>
              );
            }
          }

          return null;
        })}
      </div>
      {isUser && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <User className="h-3.5 w-3.5" />
        </div>
      )}
    </div>
  );
}
