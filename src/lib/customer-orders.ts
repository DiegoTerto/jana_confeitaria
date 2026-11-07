import "server-only";
import { hasSupabase, supabaseServer } from "./supabase/server";
import { supabaseService } from "./supabase/service";
import { guestOrderingConfigured, readGuestOrderHash } from "./guest-orders";
import type { Order } from "./orders";

// Never select the private guest hash into page data or a Client Component.
const ORDER_COLUMNS = "id,user_id,request_id,customer_phone,status,fulfillment,address,desired_date,subtotal_cents,delivery_fee_cents,estimated_total_cents,final_total_cents,created_at,order_items(*)";

export async function loadCustomerOrders() {
  const empty = { orders: [] as Order[], payments: [] as { order_id: string; checkout_url: string | null }[], error: false, paymentError: false };
  if (!hasSupabase()) return empty;
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  const guestHash = guestOrderingConfigured() ? await readGuestOrderHash() : null;
  const service = guestHash ? supabaseService() : null;
  const none = { data: [], error: null };
  const [accountResult, guestResult] = await Promise.all([
    user?.phone && user.phone_confirmed_at
      ? db.from("orders").select(ORDER_COLUMNS).eq("user_id", user.id).order("created_at", { ascending: false })
      : Promise.resolve(none),
    service && guestHash
      ? service.from("orders").select(ORDER_COLUMNS).is("user_id", null).eq("guest_access_hash", guestHash).order("created_at", { ascending: false }).limit(100)
      : Promise.resolve(none),
  ]);
  const orders = [...new Map([...(accountResult.data || []), ...(guestResult.data || [])].map((order) => [order.id, order as Order])).values()]
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  // These IDs are exclusively from the authorized queries above.
  const payments = orders.length
    ? await (service || db).from("payments").select("order_id,checkout_url").in("order_id", orders.map((order) => order.id))
    : none;
  return {
    orders,
    payments: payments.data || [],
    error: Boolean(accountResult.error || guestResult.error),
    paymentError: Boolean(payments.error),
  };
}
