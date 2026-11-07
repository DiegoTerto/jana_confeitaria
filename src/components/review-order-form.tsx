"use client";
import { useActionState, useState } from "react";
import type { Order } from "@/lib/orders";
import type { Product } from "@/lib/catalog";
import { money } from "@/lib/operation";
import { reviewOrder } from "@/app/admin/pedidos/actions";
export function ReviewOrderForm({
  order,
  products,
}: {
  order: Order;
  products: Product[];
}) {
  const [state, action, pending] = useActionState(reviewOrder, null);
  const [quantities, setQuantities] = useState<Record<string, string>>(
    Object.fromEntries(
      order.order_items
        .filter((item) => item.product_id)
        .map((item) => [item.product_id!, String(item.quantity)]),
    ),
  );
  const [fulfillment, setFulfillment] = useState(order.fulfillment);
  const [address, setAddress] = useState(order.address || "");
  const [final, setFinal] = useState(
    ((order.final_total_cents ?? order.estimated_total_cents) / 100).toFixed(2),
  );
  const items = products
    .filter(
      (product) => quantities[product.id] && quantities[product.id] !== "0",
    )
    .map((product) => ({
      product_id: product.id,
      quantity: Number(quantities[product.id]),
    }));
  return (
    <form action={action}>
      <input type="hidden" name="id" value={order.id} />
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      <h2>Ajustar pedido</h2>
      <p>
        Quantidade zero remove o produto. Os valores unitários serão atualizados
        com o catálogo ao salvar; o valor final é o acordo negociado.
      </p>
      {order.order_items.some(
        (item) => !products.some((product) => product.id === item.product_id),
      ) && (
        <p role="alert">
          Há produtos que não estão mais no catálogo. Substitua-os antes de
          salvar.
        </p>
      )}
      <div className="review-products">
        {products.map((product) => (
          <label key={product.id}>
            {product.selling_unit === "kg" ? "Peso em kg de" : "Quantidade de"} {product.name}
            <span>{money(product.price_cents)} por {product.selling_unit === "kg" ? "kg" : "unidade"}</span>
            <input
              type="number"
              min="0"
              max="999"
              step="1"
              value={quantities[product.id] || "0"}
              onChange={(event) =>
                setQuantities({
                  ...quantities,
                  [product.id]: event.target.value,
                })
              }
            />
          </label>
        ))}
      </div>
      <fieldset>
        <legend>Modalidade de recebimento</legend>
        <label className="checkbox-label">
          <input
            type="radio"
            name="fulfillment"
            value="pickup"
            checked={fulfillment === "pickup"}
            onChange={() => setFulfillment("pickup")}
          />
          Retirada
        </label>
        <label className="checkbox-label">
          <input
            type="radio"
            name="fulfillment"
            value="delivery"
            checked={fulfillment === "delivery"}
            onChange={() => setFulfillment("delivery")}
          />
          Entrega
        </label>
      </fieldset>
      {fulfillment === "delivery" && (
        <label>
          Endereço para entrega
          <textarea
            name="address"
            maxLength={1000}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </label>
      )}
      <label>
        Valor final negociado (R$)
        <input
          name="final_total"
          inputMode="decimal"
          value={final}
          onChange={(event) => setFinal(event.target.value)}
        />
      </label>
      <p>
        Inclua a taxa de entrega negociada no valor final quando houver entrega.
        A estimativa original permanece no histórico.
      </p>
      {state?.error && <p role="alert">{state.error}</p>}
      <div className="review-actions">
        <button name="decision" value="save" disabled={pending}>
          Salvar alterações
        </button>
        <button name="decision" value="approve" disabled={pending}>
          Aprovar pedido
        </button>
        <button
          name="decision"
          value="refuse"
          formNoValidate
          className="secondary"
          disabled={pending}
        >
          Recusar pedido
        </button>
      </div>
      <p>
        Aprovar confirma o valor final e encerra a edição. Recusar registra a
        decisão sem salvar alterações ainda não salvas. Nenhuma cobrança ou
        mensagem é enviada automaticamente.
      </p>
    </form>
  );
}
