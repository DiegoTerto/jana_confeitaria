"use server";
import { requireAdmin } from "@/lib/auth";
import {
  checkoutBody,
  paymentConfigured,
  providerRequest,
  remoteMatches,
  validCheckoutUrl,
  type Payment,
  type RemoteOrder,
} from "@/lib/mercado-pago";
import { supabaseService } from "@/lib/supabase/service";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
export async function generatePix(
  _previous: { error: string } | null,
  form: FormData,
) {
  const { db } = await requireAdmin();
  const orderId = String(form.get("order_id") || "");
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      orderId,
    )
  )
    return { error: "Pedido inválido." };
  if (!paymentConfigured())
    return {
      error: "Configure o Mercado Pago e o servidor antes de gerar o PIX.",
    };
  const { data, error } = await db.rpc("prepare_payment", {
    p_order_id: orderId,
  });
  if (error || !data)
    return { error: "A cobrança exige um pedido aprovado com valor final." };
  const payment = data as Payment;
  if (!payment.checkout_url) {
    try {
      const service = supabaseService();
      const body = payment.checkout_request || (await checkoutBody(payment));
      const { data: frozen, error: freezeError } = await service.rpc(
        "freeze_checkout_request",
        { p_order_id: orderId, p_request: body },
      );
      if (freezeError || !frozen)
        return {
          error: "Não foi possível preparar a cobrança. Tente novamente.",
        };
      const remote = await providerRequest<RemoteOrder>("/v1/orders", {
        body: frozen,
        key: payment.idempotency_key,
      });
      if (
        typeof remote?.id !== "string" ||
        !/^[A-Za-z0-9_-]{1,80}$/.test(remote.id) ||
        !remoteMatches(remote, { ...payment, remote_order_id: remote.id }) ||
        !validCheckoutUrl(remote.checkout_url)
      )
        return {
          error:
            "A resposta do Mercado Pago não corresponde ao pedido. Nenhum link foi liberado.",
        };
      const { error: attachError } = await service.rpc("attach_payment", {
        p_order_id: orderId,
        p_remote_id: remote.id,
        p_checkout_url: remote.checkout_url,
        p_amount: payment.amount_cents,
      });
      if (attachError)
        return {
          error:
            "A cobrança foi criada, mas o link ainda não foi salvo. Tente novamente para recuperá-lo.",
        };
    } catch {
      return {
        error:
          "Não foi possível gerar o PIX. Verifique a configuração e tente novamente.",
      };
    }
  }
  revalidatePath(`/admin/pedidos/${orderId}`);
  revalidatePath("/meus-pedidos");
  redirect(`/admin/pedidos/${orderId}?pix=1`);
}
