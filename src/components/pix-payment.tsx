"use client";
import { useActionState, useState } from "react";
import { generatePix } from "@/app/admin/pedidos/pix-actions";
export function PixPayment({
  orderId,
  approved,
  url,
  reference,
  configured,
}: {
  orderId: string;
  approved: boolean;
  url: string | null;
  reference: string | null;
  configured: boolean;
}) {
  const [state, action, pending] = useActionState(generatePix, null);
  const [copied, setCopied] = useState("");
  return (
    <aside className="payment-notice">
      <h2>Cobrança PIX</h2>
      {url ? (
        <>
          <p>Referência: {reference}</p>
          <a href={url} target="_blank" rel="noopener noreferrer">
            Abrir checkout PIX
          </a>
          <label>
            Link do PIX
            <input
              readOnly
              value={url}
              onFocus={(event) => event.target.select()}
            />
          </label>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                setCopied("Link copiado. Envie manualmente ao cliente.");
              } catch {
                setCopied(
                  "Selecione e copie o link acima para enviar ao cliente.",
                );
              }
            }}
          >
            Copiar link PIX
          </button>
          {copied && <p role="status">{copied}</p>}
        </>
      ) : (
        <>
          {!approved && <p>A cobrança exige um pedido aprovado.</p>}
          {approved && !configured && (
            <p>
              Configure as credenciais do Mercado Pago e o servidor para gerar o
              PIX.
            </p>
          )}
          <form action={action}>
            <input type="hidden" name="order_id" value={orderId} />
            <button disabled={!approved || !configured || pending}>
              {pending ? "Gerando PIX…" : "Gerar PIX"}
            </button>
          </form>
          {state?.error && <p role="alert">{state.error}</p>}
        </>
      )}
      <p>
        O link pode ser enviado manualmente ao cliente. O pedido só muda para
        pago após a confirmação autenticada do Mercado Pago.
      </p>
    </aside>
  );
}
