import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
if (process.env.E2E_SUPABASE_ISOLATED !== "true")
  throw new Error("Mock exclusivo de E2E isolado.");
const port = Number(process.env.E2E_MP_PORT || 3106);
let failNextCreationReply = false;
const orders = new Map();
const requests = new Map();
const methods = [
  { id: "pix", payment_type_id: "bank_transfer" },
  { id: "visa", payment_type_id: "credit_card" },
  { id: "bolbradesco", payment_type_id: "ticket" },
  { id: "ted", payment_type_id: "bank_transfer" },
  { id: "account_money", payment_type_id: "account_money" },
];
async function bodyOf(request) {
  let text = "";
  for await (const part of request) {
    text += part;
    if (text.length > 100000) throw new Error("Payload excessivo");
  }
  return JSON.parse(text || "{}");
}
function send(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}
const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://127.0.0.1");
  try {
    if (url.pathname === "/health") return send(response, 200, { ok: true });
    if (
      url.pathname === "/__control/fail-next-creation-reply" &&
      request.method === "POST"
    ) {
      failNextCreationReply = true;
      return send(response, 200, { ok: true });
    }
    if (
      url.pathname.startsWith("/__control/order/") &&
      request.method === "PUT"
    ) {
      const id = decodeURIComponent(url.pathname.split("/").at(-1));
      if (!orders.has(id))
        return send(response, 404, { error: "Unknown fixture order" });
      const update = await bodyOf(request);
      orders.set(id, { ...orders.get(id), ...update });
      return send(response, 200, { ok: true });
    }
    if (request.headers.authorization !== "Bearer local-e2e-token")
      return send(response, 401, { error: "Mock token required" });
    if (url.pathname === "/v1/payment_methods")
      return send(response, 200, methods);
    if (url.pathname === "/v1/orders" && request.method === "POST") {
      const body = await bodyOf(request);
      const restrictions = body.config?.payment_method;
      if (
        body.type !== "online" ||
        body.processing_mode !== "manual" ||
        !methods
          .filter((method) => method.id !== "pix")
          .every((method) =>
            restrictions?.not_allowed_ids?.includes(method.id),
          ) ||
        restrictions?.not_allowed_ids?.includes("pix") ||
        !restrictions?.not_allowed_types?.includes("account_money") ||
        restrictions?.not_allowed_types?.includes("bank_transfer") ||
        body.items?.length !== 1 ||
        body.items[0].unit_price !== body.total_amount ||
        body.items[0].quantity !== 1
      )
        return send(response, 400, {
          error: "Checkout must match final amount and offer only PIX",
        });
      const key = request.headers["x-idempotency-key"];
      if (requests.has(key)) {
        const saved = requests.get(key);
        if (JSON.stringify(saved.body) !== JSON.stringify(body))
          return send(response, 409, { error: "Changed idempotent body" });
        return send(response, 201, orders.get(saved.id));
      }
      const id = `ORDTEST${randomUUID().replaceAll("-", "").toUpperCase()}`;
      const order = {
        ...body,
        id,
        status: "created",
        status_detail: "created",
        total_paid_amount: "0.00",
        currency: "BRL",
        user_id: "123456",
        checkout_url: `https://www.mercadopago.com.br/checkout/v1/redirect?order_id=${id}`,
        transactions: { payments: [] },
      };
      orders.set(id, order);
      requests.set(key, { body, id });
      if (failNextCreationReply) {
        failNextCreationReply = false;
        return send(response, 503, {
          error: "Reply lost after provider created order",
        });
      }
      return send(response, 201, order);
    }
    if (url.pathname.startsWith("/v1/orders/")) {
      const id = decodeURIComponent(url.pathname.split("/").at(-1));
      return orders.has(id)
        ? send(response, 200, orders.get(id))
        : send(response, 404, { error: "Unknown fixture order" });
    }
    return send(response, 404, { error: "Mock route unavailable" });
  } catch {
    return send(response, 400, { error: "Mock request invalid" });
  }
});
server.listen(port, "127.0.0.1", () =>
  process.stdout.write(`Mercado Pago E2E mock ready on ${port}\n`),
);
process.on("SIGTERM", () => server.close());
process.on("SIGINT", () => server.close());
