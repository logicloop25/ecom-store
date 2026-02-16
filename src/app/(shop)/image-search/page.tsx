"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Image as ImageIcon, Loader2, Sparkles } from "lucide-react";
import { ProductGrid } from "@/components/products/product-grid";
import type { Product } from "@/types/product";

interface Analysis {
  type?: string;
  style?: string;
  color?: string;
  material?: string;
}

export default function ImageSearchPage() {
  const [results, setResults] = useState<Product[]>([]);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Show preview
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);

    // Search
    setIsSearching(true);
    setResults([]);
    setAnalysis(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/image-search", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      setAnalysis(data.analysis);
      setResults(data.products ?? []);
    } catch (error) {
      console.error("Image search failed:", error);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] },
    maxFiles: 1,
    disabled: isSearching,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-10 max-w-2xl mx-auto text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-1.5 text-sm font-medium">
          <Sparkles className="h-4 w-4 text-accent" />
          AI-Powered
        </div>
        <h1 className="text-3xl font-bold sm:text-4xl">Image Search</h1>
        <p className="mt-3 text-muted-foreground">
          Upload a photo of furniture you love, and our AI will find similar
          items in our catalog
        </p>
      </div>

      {/* Upload Area */}
      <div className="mx-auto max-w-xl">
        <div
          {...getRootProps()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
            isDragActive
              ? "border-accent bg-accent/5"
              : "border-border hover:border-muted-foreground/30"
          } ${isSearching ? "pointer-events-none opacity-60" : ""}`}
        >
          <input {...getInputProps()} />
          {preview ? (
            <div className="space-y-4">
              <img
                src={preview}
                alt="Uploaded preview"
                className="mx-auto max-h-56 rounded-xl object-contain"
              />
              {isSearching ? (
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing your image...
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Drop or click to search with a different image
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                {isDragActive ? (
                  <ImageIcon className="h-8 w-8 text-accent" />
                ) : (
                  <Upload className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <div>
                <p className="text-base font-medium">
                  {isDragActive
                    ? "Drop your image here"
                    : "Upload a furniture image"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  PNG, JPG, or WebP
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Analysis Tags */}
      {analysis && (
        <div className="mx-auto mt-6 max-w-xl">
          <p className="mb-2 text-sm font-medium text-muted-foreground">
            AI detected:
          </p>
          <div className="flex flex-wrap gap-2">
            {analysis.type && (
              <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium">
                {analysis.type}
              </span>
            )}
            {analysis.style && (
              <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium">
                {analysis.style}
              </span>
            )}
            {analysis.color && (
              <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium">
                {analysis.color}
              </span>
            )}
            {analysis.material && (
              <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium">
                {analysis.material}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-6 text-2xl font-bold">Similar Products</h2>
          <ProductGrid products={results} />
        </div>
      )}
    </div>
  );
}
