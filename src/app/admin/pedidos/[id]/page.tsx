import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { ORDER_STATUS, displayDate, type Order } from "@/lib/orders";
import { money } from "@/lib/operation";
import type { Product } from "@/lib/catalog";
import { ReviewOrderForm } from "@/components/review-order-form";
import { PixPayment } from "@/components/pix-payment";
import { paymentConfigured } from "@/lib/mercado-pago";
export const dynamic = "force-dynamic";
export default async function OrderReview({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ salvo?: string }>;
}) {
  const { db } = await requireAdmin();
  const { id } = await params;
  const { data, error } = await db
    .from("orders")
    .select("*,order_items(*)")
    .eq("id", id)
    .maybeSingle();
  if (error)
    return (
      <section>
        <h1>Analisar pedido</h1>
        <p role="alert">Não foi possível carregar o pedido.</p>
      </section>
    );
  if (!data) notFound();
  const order = data as Order;
  const { data: payment, error: paymentError } = await db
    .from("payments")
    .select("checkout_url,remote_order_id")
    .eq("order_id", id)
    .maybeSingle();
  const { data: products, error: productError } =
    order.status === "analysis"
      ? await db
          .from("products")
          .select("id,name,description,price_cents,photo_path,category,selling_unit")
          .order("name")
      : { data: [], error: null };
  const { salvo } = await searchParams;
  return (
    <section>
      <Link href="/admin/pedidos">Voltar aos pedidos</Link>
      <h1>Pedido {order.id.slice(0, 8)}</h1>
      {salvo && (
        <p role="status" className="success">
          {salvo === "save" ? "Alterações salvas." : "Decisão registrada."}
        </p>
      )}
      <p className="order-status">{ORDER_STATUS[order.status]}</p>
      <p>Telefone do cliente: {order.customer_phone}</p>
      <p>
        Converse diretamente com o cliente para combinar os detalhes e comunicar
        a decisão.
      </p>
      <p>Data desejada: {displayDate(order.desired_date)}</p>
      <p>
        Modalidade: {order.fulfillment === "delivery" ? "Entrega" : "Retirada"}
      </p>
      {order.address && <p>Endereço: {order.address}</p>}
      <ul>
        {order.order_items.map((item) => (
          <li key={item.id}>
            {item.quantity} {item.selling_unit === "kg" ? "kg de" : "×"} {item.product_name} ·{" "}
            {money(item.unit_price_cents * item.quantity)}
          </li>
        ))}
      </ul>
      <aside className="notice">
        <h2>Estimativa original da solicitação</h2>
        <p>Itens no envio: {money(order.subtotal_cents)}</p>
        <p>Taxa de entrega no envio: {money(order.delivery_fee_cents)}</p>
        <p>Total estimado no envio: {money(order.estimated_total_cents)}</p>
      </aside>
      {order.final_total_cents !== null && (
        <p>
          <strong>
            Valor final negociado: {money(order.final_total_cents)}
          </strong>
        </p>
      )}
      {order.status === "analysis" ? (
        productError ? (
          <p role="alert">
            Não foi possível carregar o catálogo para editar o pedido.
          </p>
        ) : (
          <ReviewOrderForm
            order={order}
            products={(products || []) as Product[]}
          />
        )
      ) : (
        <p>
          O pedido foi decidido. Produtos, recebimento e valor final estão
          encerrados para edição.
        </p>
      )}
      {paymentError ? (
        <p role="alert">Não foi possível carregar a cobrança.</p>
      ) : (
        <PixPayment
          orderId={order.id}
          approved={order.status === "awaiting_payment"}
          url={payment?.checkout_url || null}
          reference={payment?.remote_order_id || null}
          configured={paymentConfigured()}
        />
      )}
    </section>
  );
}
