import { StorefrontHome } from "@/components/storefront/home";
import { loadProducts, photoUrl } from "@/lib/catalog";
import { officialMenu } from "@/lib/official-menu";
import { hasSupabase } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function Home() {
  const { products, error } = await loadProducts();
  const reference = !hasSupabase();
  return <StorefrontHome
    mode={reference ? "reference" : error ? "unavailable" : "live"}
    error={reference ? null : error}
    products={reference ? officialMenu.map((cake) => ({
      ...cake,
      photo: cake.image || null,
    })) : products.map((product) => ({
      ...product,
      photo: photoUrl(product.photo_path),
      category: product.category || "Da cozinha da Jana",
      unit: product.selling_unit || "un",
    }))}
  />;
}
