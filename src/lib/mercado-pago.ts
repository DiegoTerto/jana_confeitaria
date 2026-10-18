import "server-only";
export type Payment = {
  order_id: string;
  amount_cents: number;
  idempotency_key: string;
  checkout_request: Record<string, unknown> | null;
  remote_order_id: string | null;
  checkout_url: string | null;
  paid_at: string | null;
};
export type RemoteOrder = {
  id: string;
  type: string;
  processing_mode: string;
  status: string;
  status_detail: string;
  external_reference: string;
  total_amount: string;
  total_paid_amount: string;
  currency: string;
  user_id: string | number;
  checkout_url?: string;
  transactions?: {
    payments?: {
      amount: string;
      paid_amount: string;
      status: string;
      status_detail: string;
      payment_method?: { id: string; type: string };
    }[];
  };
};
export function amountCents(value: unknown): bigint | null {
  if (typeof value !== "string" || !/^\d{1,12}(?:\.\d{1,2})?$/.test(value))
    return null;
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * BigInt(100) + BigInt(fraction.padEnd(2, "0"));
}
export function paymentConfigured() {
  return Boolean(
    process.env.MERCADO_PAGO_ACCESS_TOKEN &&
      process.env.MERCADO_PAGO_SELLER_ID &&
      process.env.MERCADO_PAGO_WEBHOOK_SECRET &&
      process.env.APP_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}
function apiBase() {
  const override = process.env.E2E_MERCADO_PAGO_API_URL;
  if (!override) return "https://api.mercadopago.com";
  const parsed = new URL(override);
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.E2E_SUPABASE_ISOLATED !== "true" ||
    parsed.protocol !== "http:" ||
    !["127.0.0.1", "localhost"].includes(parsed.hostname) ||
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.username ||
    parsed.password
  )
    throw new Error(
      "Mock de pagamento permitido somente em desenvolvimento isolado.",
    );
  return parsed.origin;
}
export async function providerRequest<T>(
  path: string,
  options?: { body: Record<string, unknown>; key: string },
): Promise<T> {
  const token = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!token) throw new Error("Mercado Pago não configurado.");
  const response = await fetch(`${apiBase()}${path}`, {
    method: options ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options ? { "X-Idempotency-Key": options.key } : {}),
    },
    body: options ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok)
    throw new Error("A API de pagamento não respondeu com sucesso.");
  return response.json() as Promise<T>;
}
export function validCheckoutUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      ["www.mercadopago.com.br", "mercadopago.com.br"].includes(url.hostname) &&
      !url.username &&
      !url.password &&
      !url.port &&
      url.pathname.startsWith("/checkout/")
    );
  } catch {
    return false;
  }
}
export function remoteMatches(remote: RemoteOrder, payment: Payment) {
  return (
    remote &&
    remote.id === payment.remote_order_id &&
    remote.type === "online" &&
    remote.processing_mode === "manual" &&
    remote.external_reference === payment.order_id &&
    remote.currency === "BRL" &&
    String(remote.user_id) === process.env.MERCADO_PAGO_SELLER_ID &&
    amountCents(remote.total_amount) === BigInt(payment.amount_cents)
  );
}
export function confirmedPix(remote: RemoteOrder, payment: Payment) {
  if (
    !remoteMatches(remote, payment) ||
    remote.status !== "processed" ||
    remote.status_detail !== "accredited" ||
    amountCents(remote.total_paid_amount) !== BigInt(payment.amount_cents)
  )
    return false;
  const payments = remote.transactions?.payments;
  if (!Array.isArray(payments) || payments.length !== 1) return false;
  const transaction = payments[0];
  return (
    transaction.payment_method?.id === "pix" &&
    transaction.payment_method.type === "bank_transfer" &&
    transaction.status === "processed" &&
    transaction.status_detail === "accredited" &&
    amountCents(transaction.amount) === BigInt(payment.amount_cents) &&
    amountCents(transaction.paid_amount) === BigInt(payment.amount_cents)
  );
}
export async function checkoutBody(payment: Payment) {
  const app = new URL(process.env.APP_URL!);
  if (
    app.username ||
    app.password ||
    app.search ||
    app.hash ||
    (app.protocol !== "https:" &&
      !(
        process.env.NODE_ENV === "development" &&
        process.env.E2E_SUPABASE_ISOLATED === "true" &&
        app.protocol === "http:" &&
        ["127.0.0.1", "localhost"].includes(app.hostname)
      ))
  )
    throw new Error("APP_URL deve usar HTTPS.");
  const methods = await providerRequest<
    { id: string; payment_type_id: string }[]
  >("/v1/payment_methods");
  if (
    !Array.isArray(methods) ||
    methods.some(
      (method) =>
        !method ||
        typeof method.id !== "string" ||
        !method.id ||
        typeof method.payment_type_id !== "string" ||
        !method.payment_type_id,
    ) ||
    !methods.some(
      (method) =>
        method.id === "pix" && method.payment_type_id === "bank_transfer",
    )
  )
    throw new Error("A conta do Mercado Pago precisa ter PIX habilitado.");
  const ids = [
    ...new Set([
      "account_money",
      ...methods
        .filter((method) => method.id !== "pix")
        .map((method) => method.id),
    ]),
  ].sort();
  const types = [
    ...new Set([
      "account_money",
      "credit_card",
      "debit_card",
      "prepaid_card",
      "ticket",
      "atm",
      "digital_currency",
      ...methods
        .map((method) =>
          method.payment_type_id === "digital_wallet"
            ? "digital_currency"
            : method.payment_type_id,
        )
        .filter((type) => type !== "bank_transfer"),
    ]),
  ].sort();
  const amount = `${Math.floor(payment.amount_cents / 100)}.${String(payment.amount_cents % 100).padStart(2, "0")}`;
  const returnUrl = new URL("/meus-pedidos", app).toString();
  return {
    type: "online",
    processing_mode: "manual",
    total_amount: amount,
    external_reference: payment.order_id,
    items: [
      {
        title: `Pedido Jana ${payment.order_id}`,
        quantity: 1,
        unit_price: amount,
      },
    ],
    config: {
      online: {
        success_url: returnUrl,
        failure_url: returnUrl,
        pending_url: returnUrl,
        auto_return: "approved",
      },
      payment_method: {
        not_allowed_types: types,
        not_allowed_ids: ids,
      },
    },
  };
}
