import "server-only";
import { hasSupabase, supabaseServer } from "./supabase/server";
export type Product = {
  id: string;
  name: string;
  description: string;
  price_cents: number;
  photo_path: string | null;
  category?: string;
  selling_unit?: "un" | "kg";
};
export function photoUrl(path: string | null) {
  return path && process.env.NEXT_PUBLIC_SUPABASE_URL
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-photos/${path.split("/").map(encodeURIComponent).join("/")}`
    : null;
}
export async function loadProducts(): Promise<{
  products: Product[];
  error: string | null;
}> {
  if (!hasSupabase())
    return {
      products: [],
      error: "O catálogo aguarda a configuração da loja.",
    };
  const db = await supabaseServer();
  const { data, error } = await db
    .from("products")
    .select("id,name,description,price_cents,photo_path,category,selling_unit")
    .order("name");
  return {
    products: data || [],
    error: error
      ? "Não foi possível carregar o catálogo. Tente novamente em instantes."
      : null,
  };
}
