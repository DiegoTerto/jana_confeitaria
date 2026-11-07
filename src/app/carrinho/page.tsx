import { Cart } from "@/components/cart";
import { loadProducts } from "@/lib/catalog";
import { officialMenu } from "@/lib/official-menu";
import { operationToday } from "@/lib/operation";
import { loadOperation } from "@/lib/store-operation";
import { hasSupabase, supabaseServer } from "@/lib/supabase/server";
import { guestOrderingConfigured } from "@/lib/guest-orders";
export const dynamic = "force-dynamic";
export default async function CartPage() {
  const reference = !hasSupabase();
  const [{ products }, operation] = await Promise.all([
    loadProducts(),
    loadOperation(),
  ]);
  let defaultPhone = "";
  if (hasSupabase()) {
    const db = await supabaseServer();
    const {
      data: { user },
    } = await db.auth.getUser();
    if (user?.phone_confirmed_at) defaultPhone = user.phone || "";
  }
  return (
    <Cart
      source={reference ? "reference" : "live"}
      products={reference ? officialMenu.map((cake) => ({ ...cake, photo_path: null })) : products.map((product) => ({ ...product, unit: product.selling_unit || "un" as const }))}
      operation={operation}
      today={operationToday()}
      defaultPhone={defaultPhone}
      orderingEnabled={guestOrderingConfigured()}
    />
  );
}
