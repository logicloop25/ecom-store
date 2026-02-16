export interface ProductDimensions {
  width: number;
  height: number;
  depth: number;
  unit: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category_id: string | null;
  material: string | null;
  dimensions: ProductDimensions | null;
  weight: number | null;
  color: string | null;
  style: string | null;
  stock_quantity: number;
  is_available: boolean;
  images: string[];
  thumbnail_url: string | null;
  created_at: string;
  updated_at: string;
  category?: {
    name: string;
    slug: string;
  } | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
}

export interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  style?: string;
  search?: string;
}
