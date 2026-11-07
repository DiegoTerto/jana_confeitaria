"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/catalog";
import type { Operation } from "@/lib/store-operation";
import { availableDate, money } from "@/lib/operation";
import { displayDate } from "@/lib/orders";
import { useDraft, type DraftSource } from "./cart-draft";
import { submitOrder } from "@/app/carrinho/actions";
import { normalizeCustomerPhone } from "@/lib/phone";
export function Cart({
  products,
  operation,
  today,
  defaultPhone = "",
  orderingEnabled = false,
  source = "live",
}: {
  products: (Product & { unit?: "un" | "kg" })[];
  operation: Operation | null;
  today: string;
  defaultPhone?: string;
  orderingEnabled?: boolean;
  source?: DraftSource;
}) {
  const { draft, setDraft, ready } = useDraft(source, products.map((product) => product.id));
  const phone = draft.customer_phone || defaultPhone;
  const [review, setReview] = useState(false);
  const [validation, setValidation] = useState("");
  const [horizon, setHorizon] = useState(90);
  const [state, action, pending] = useActionState(submitOrder, null);
  const entries = Object.entries(draft.items).map(([id, quantity]) => ({
    product: products.find((p) => p.id === id),
    id,
    quantity,
  }));
  const missing = entries.some((entry) => !entry.product);
  const subtotal = entries.reduce(
    (sum, item) => sum + (item.product?.price_cents || 0) * item.quantity,
    0,
  );
  const fee =
    draft.fulfillment === "delivery" ? operation?.delivery_fee_cents || 0 : 0;
  const dates: string[] = [];
  if (operation)
    for (let offset = 2; offset <= horizon; offset++) {
      const date = new Date(`${today}T12:00:00Z`);
      date.setUTCDate(date.getUTCDate() + offset);
      const formatted = date.toISOString().slice(0, 10);
      if (availableDate(formatted, operation.hours, today))
        dates.push(formatted);
    }
  function revise() {
    if (source === "reference") return;
    if (
      !operation ||
      !orderingEnabled ||
      !normalizeCustomerPhone(phone) ||
      missing ||
      !entries.length ||
      !availableDate(draft.desired_date, operation.hours, today) ||
      (draft.fulfillment === "delivery" && !draft.address.trim())
    ) {
      setValidation(
        "Informe um telefone com DDD, escolha produtos disponíveis, uma data aberta e o endereço para entrega.",
      );
      return;
    }
    setValidation("");
    setReview(true);
  }
  if (!ready)
    return (
      <section>
        <h1>Minha encomenda</h1>
        <p>Carregando sua encomenda…</p>
      </section>
    );
  if (!entries.length)
    return (
      <section>
        <h1>Minha encomenda</h1>
        <p>Sua encomenda ainda está vazia.</p>
        <Link href="/">Escolher doces no catálogo</Link>
      </section>
    );
  return (
    <section>
      <h1>{review ? "Revisar solicitação" : "Minha encomenda"}</h1>
      <p>
        Você não paga ao enviar. A Jana analisa os detalhes e confirma o valor
        final antes da cobrança PIX.
      </p>
      {source === "reference" ? (
        <p className="notice">Sua sacola está salva nesta aba. Você pode ajustar os bolos e as quantidades. O envio de pedidos pelo site estará disponível em breve.</p>
      ) : !operation && (
        <p role="alert">
          A operação da loja aguarda configuração. Você pode preservar sua
          encomenda e voltar depois.
        </p>
      )}
      {(validation || state?.error) && (
        <p role="alert">{validation || state?.error}</p>
      )}
      {review ? <p>Telefone para contato: {phone}</p> : <label>
        Telefone para contato
        <input type="tel" name="customer_phone" aria-label="Telefone para contato" aria-describedby="checkout-phone-help" autoComplete="tel" inputMode="tel" maxLength={40} placeholder="(44) 99999-9999" value={phone} onChange={(event) => setDraft((current) => ({ ...current, customer_phone: event.target.value }))} required />
        <small id="checkout-phone-help">Não precisa criar conta. A Jana usará este número para combinar os detalhes.</small>
      </label>}
      <ul className="cart-items">
        {entries.map((item) => (
          <li key={item.id}>
            <div>
              <strong>{item.product?.name || "Produto indisponível"}</strong>
              <p>{money(item.product?.price_cents || 0)} por {item.product?.unit === "kg" ? "kg" : "unidade"}</p>
            </div>
            {review ? (
              <p>Quantidade: {item.quantity}</p>
            ) : (
              <>
                <label>
                  {item.product?.unit === "kg" ? "Peso em kg de" : "Quantidade de"} {item.product?.name || "produto indisponível"}
                  <input
                    type="number"
                    min="1"
                    max="999"
                    value={item.quantity}
                    onChange={(event) => {
                      const quantity = Number(event.target.value);
                      if (
                        Number.isInteger(quantity) &&
                        quantity >= 1 &&
                        quantity <= 999
                      )
                        setDraft((current) => ({
                          ...current,
                          items: { ...current.items, [item.id]: quantity },
                        }));
                    }}
                  />
                </label>
                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    setDraft((current) => {
                      const items = { ...current.items };
                      delete items[item.id];
                      return { ...current, items };
                    })
                  }
                >
                  Remover {item.product?.name || "produto"}
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
      {source === "reference" ? (
        <p>Valores do cardápio 2026. Para os bolos por kg, ajuste o peso em quilos inteiros; o peso e o valor final serão confirmados com a Jana.</p>
      ) : review ? (
        <>
          <p>
            Modalidade:{" "}
            {draft.fulfillment === "delivery" ? "Entrega" : "Retirada"}
          </p>
          {draft.fulfillment === "delivery" && <p>Endereço: {draft.address}</p>}
          <p>Data desejada: {displayDate(draft.desired_date)}</p>
        </>
      ) : (
        <>
          <fieldset>
            <legend>Como quer receber?</legend>
            <label className="radio">
              <input
                type="radio"
                name="mode"
                checked={draft.fulfillment === "pickup"}
                onChange={() =>
                  setDraft((current) => ({ ...current, fulfillment: "pickup" }))
                }
              />
              Retirada
            </label>
            <label className="radio">
              <input
                type="radio"
                name="mode"
                checked={draft.fulfillment === "delivery"}
                onChange={() =>
                  setDraft((current) => ({
                    ...current,
                    fulfillment: "delivery",
                  }))
                }
              />
              Entrega
            </label>
          </fieldset>
          {draft.fulfillment === "delivery" && (
            <label>
              Endereço para entrega
              <textarea
                maxLength={1000}
                value={draft.address}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    address: event.target.value,
                  }))
                }
                required
              />
            </label>
          )}
          <label>
            Data desejada
            <select
              value={draft.desired_date}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  desired_date: event.target.value,
                }))
              }
            >
              <option value="">Selecione uma data aberta</option>
              {dates.map((date) => (
                <option key={date} value={date}>
                  {displayDate(date)}
                </option>
              ))}
            </select>
          </label>
          <p>
            Somente dias abertos, com pelo menos dois dias de antecedência. O
            horário será combinado com a Jana.
          </p>
          <button
            type="button"
            className="secondary"
            onClick={() => setHorizon((current) => current + 90)}
          >
            Ver mais datas
          </button>
        </>
      )}
      <div className="order-totals">
        <p>Itens: {money(subtotal)}</p>
        {source !== "reference" && <p>Taxa de entrega: {money(fee)}</p>}
        <strong>Total estimado: {money(subtotal + fee)}</strong>
      </div>
      {source === "reference" ? (
        <p>Você ainda não enviou um pedido. Confirme disponibilidade e detalhes com a Jana.</p>
      ) : review ? (
        <>
          <button
            type="button"
            className="secondary"
            disabled={pending}
            onClick={() => setReview(false)}
          >
            Voltar e editar
          </button>
            <form action={action}>
              <input type="hidden" name="customer_phone" value={phone} />
              <input type="hidden" name="request_id" value={draft.request_id} />
              <input
                type="hidden"
                name="items"
                value={JSON.stringify(
                  entries.map((item) => ({
                    product_id: item.id,
                    quantity: item.quantity,
                  })),
                )}
              />
              <input
                type="hidden"
                name="fulfillment"
                value={draft.fulfillment}
              />
              <input type="hidden" name="address" value={draft.address} />
              <input
                type="hidden"
                name="desired_date"
                value={draft.desired_date}
              />
              <button disabled={pending || !orderingEnabled}>
                {pending ? "Enviando…" : "Enviar solicitação"}
              </button>
            </form>
        </>
      ) : (
        <button type="button" disabled={!operation || !orderingEnabled || missing} onClick={revise}>
          Revisar solicitação
        </button>
      )}
      <p>
        <Link href="/">Continuar escolhendo doces</Link>
      </p>
    </section>
  );
}
