"use server";
import { requireCustomer } from "@/lib/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
export async function submitOrder(
  _previous: { error: string } | null,
  form: FormData,
) {
  const { db } = await requireCustomer();
  const request = String(form.get("request_id") || "");
  const mode = String(form.get("fulfillment") || "");
  const address = String(form.get("address") || "").trim();
  const date = String(form.get("desired_date") || "");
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
  const { data, error } = await db.rpc("create_order", {
    p_request_id: request,
    p_items: items,
    p_fulfillment: mode,
    p_address: mode === "delivery" ? address : null,
    p_desired_date: date,
  });
  if (error || !data)
    return {
      error:
        "Não foi possível enviar. Revise a disponibilidade da data e dos produtos e tente novamente.",
    };
  revalidatePath("/meus-pedidos");
  redirect(`/meus-pedidos?enviado=${data}`);
}
