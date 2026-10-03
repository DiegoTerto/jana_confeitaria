import { Cart } from "@/components/cart";
import { loadProducts } from "@/lib/catalog";
import { operationToday } from "@/lib/operation";
import { loadOperation } from "@/lib/store-operation";
import { hasSupabase, supabaseServer } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function CartPage() {
  const [{ products }, operation] = await Promise.all([
    loadProducts(),
    loadOperation(),
  ]);
  let authenticated = false;
  if (hasSupabase()) {
    const db = await supabaseServer();
    const {
      data: { user },
    } = await db.auth.getUser();
    authenticated = Boolean(user?.phone && user.phone_confirmed_at);
  }
  return (
    <Cart
      products={products}
      operation={operation}
      today={operationToday()}
      authenticated={authenticated}
    />
  );
}
