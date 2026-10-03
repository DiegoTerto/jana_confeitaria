"use server";
import { requireAdmin } from "@/lib/auth";
import { centsFromInput } from "@/lib/operation";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
export async function reviewOrder(
  _previous: { error: string } | null,
  form: FormData,
) {
  const { db } = await requireAdmin();
  const id = String(form.get("id") || "");
  const decision = String(form.get("decision") || "");
  const final = centsFromInput(String(form.get("final_total") || ""));
  const fulfillment = String(form.get("fulfillment") || "");
  const address = String(form.get("address") || "").trim();
  let items: unknown;
  try {
    items = JSON.parse(String(form.get("items") || ""));
  } catch {
    return { error: "Confira os produtos selecionados." };
  }
  if (
    !/^[0-9a-f-]{36}$/.test(id) ||
    !["save", "approve", "refuse"].includes(decision) ||
    (decision !== "refuse" &&
      (!final ||
        !["pickup", "delivery"].includes(fulfillment) ||
        (fulfillment === "delivery" && (!address || address.length > 1000))))
  )
    return {
      error:
        "Informe produtos, modalidade, endereço de entrega e um valor final positivo.",
    };
  const { error } = await db.rpc("review_order", {
    p_order_id: id,
    p_items: items,
    p_fulfillment: fulfillment,
    p_address: address,
    p_final_total: final,
    p_decision: decision,
  });
  if (error)
    return {
      error:
        "Não foi possível salvar. O pedido pode já ter sido decidido. Recarregue e confira os produtos, quantidades e valor final.",
    };
  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${id}`);
  revalidatePath("/meus-pedidos");
  redirect(`/admin/pedidos/${id}?salvo=${decision}`);
}
