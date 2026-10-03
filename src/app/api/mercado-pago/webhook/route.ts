import { authenticWebhook } from "@/lib/payment-signature";
import {
  confirmedPix,
  providerRequest,
  type Payment,
  type RemoteOrder,
} from "@/lib/mercado-pago";
import { supabaseService } from "@/lib/supabase/service";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const remoteId = authenticWebhook(request);
  if (!remoteId)
    return Response.json({ error: "Assinatura inválida." }, { status: 401 });
  let body: { type?: string; data?: { id?: string } };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Notificação inválida." }, { status: 400 });
  }
  if (
    !body ||
    body.type !== "order" ||
    (body.data?.id !== undefined && body.data.id !== remoteId)
  )
    return Response.json({ error: "Referência divergente." }, { status: 400 });
  try {
    const service = supabaseService();
    const { data, error } = await service
      .from("payments")
      .select("*")
      .eq("remote_order_id", remoteId)
      .maybeSingle();
    if (error || !data)
      return Response.json(
        { error: "Cobrança ainda indisponível." },
        { status: 503 },
      );
    const payment = data as Payment;
    const remote = await providerRequest<RemoteOrder>(
      `/v1/orders/${encodeURIComponent(remoteId)}`,
    );
    if (!confirmedPix(remote, payment))
      return Response.json({ received: true, paid: false });
    const { data: changed, error: updateError } = await service.rpc(
      "mark_order_paid",
      {
        p_order_id: payment.order_id,
        p_remote_id: remoteId,
        p_amount: payment.amount_cents,
      },
    );
    if (updateError)
      return Response.json(
        { error: "Não foi possível registrar o pagamento." },
        { status: 503 },
      );
    return Response.json({
      received: true,
      paid: true,
      changed: Boolean(changed),
    });
  } catch {
    return Response.json(
      { error: "Serviço de confirmação indisponível." },
      { status: 503 },
    );
  }
}
