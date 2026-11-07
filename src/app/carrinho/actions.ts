"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseService } from "@/lib/supabase/service";
import { ensureGuestOrderHash, guestOrderingConfigured } from "@/lib/guest-orders";
import { normalizeCustomerPhone } from "@/lib/phone";
export async function submitOrder(
  _previous: { error: string } | null,
  form: FormData,
) {
  if (!guestOrderingConfigured()) return { error: "O envio de pedidos ainda aguarda a configuração da loja." };
  const request = String(form.get("request_id") || "");
  const mode = String(form.get("fulfillment") || "");
  const address = String(form.get("address") || "").trim();
  const date = String(form.get("desired_date") || "");
  const phone = normalizeCustomerPhone(String(form.get("customer_phone") || ""));
  if (!phone) return { error: "Informe um telefone válido com DDD para a Jana entrar em contato." };
  let items: unknown;
  try {
    items = JSON.parse(String(form.get("items") || ""));
  } catch {
    return { error: "Revise os itens da sua encomenda." };
  }
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      request,
    ) ||
    !["pickup", "delivery"].includes(mode) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Array.isArray(items) ||
    items.length < 1 ||
    items.length > 100 ||
    (mode === "delivery" && (!address || address.length > 1000))
  )
    return { error: "Revise os itens, a data e o endereço da sua encomenda." };
  const publicDb = await supabaseServer();
  const { data: { user } } = await publicDb.auth.getUser();
  const isExistingCustomer = Boolean(user?.phone_confirmed_at && normalizeCustomerPhone(user.phone || "") === phone);
  const parameters = {
    p_request_id: request,
    p_items: items,
    p_fulfillment: mode,
    p_address: mode === "delivery" ? address : null,
    p_desired_date: date,
  };
  const { data, error } = isExistingCustomer
    ? await publicDb.rpc("create_order", parameters)
    : await supabaseService().rpc("create_guest_order", {
      ...parameters,
      p_phone: phone,
      p_guest_access_hash: await ensureGuestOrderHash(),
    });
  if (error || !data)
    return {
      error:
        "Não foi possível enviar. Revise a disponibilidade da data e dos produtos e tente novamente.",
    };
  revalidatePath("/meus-pedidos");
  revalidatePath("/admin/pedidos");
  redirect(`/meus-pedidos?enviado=${data}`);
}
