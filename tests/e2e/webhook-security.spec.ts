import { test, expect } from "@playwright/test";
test("notificação de pagamento sem assinatura é rejeitada antes de acessar serviços", async ({
  request,
}) => {
  const response = await request.post(
    "/api/mercado-pago/webhook?data.id=ORDINVALID&type=order",
    { data: { type: "order", data: { id: "ORDINVALID" } } },
  );
  expect(response.status()).toBe(401);
});

import { createHmac } from "node:crypto";
function signature(id: string, requestId: string, ts: string) {
  return `ts=${ts},v1=${createHmac("sha256", process.env.MERCADO_PAGO_WEBHOOK_SECRET!).update(`id:${id.toLowerCase()};request-id:${requestId};ts:${ts};`).digest("hex")}`;
}
test("assinatura malformada ou query alterada nunca confirma um pagamento", async ({
  request,
}) => {
  const requestId = "security-test";
  const ts = "1742505638683";
  for (const signed of [
    `ts=${ts},v1=invalid`,
    `ts=${ts},v1=${"0".repeat(64)}`,
    signature("ORDDIFFERENT", requestId, ts),
  ]) {
    const response = await request.post(
      "/api/mercado-pago/webhook?data.id=ORDINVALID&type=order",
      {
        headers: { "x-signature": signed, "x-request-id": requestId },
        data: { type: "order", data: { id: "ORDINVALID" } },
      },
    );
    expect(response.status()).toBe(401);
  }
});
test("assinatura válida não aceita referência do body diferente da query assinada", async ({
  request,
}) => {
  const id = "ORDSIGNED",
    requestId = "body-reference-test",
    ts = "1742505638683";
  const response = await request.post(
    `/api/mercado-pago/webhook?data.id=${id}&type=order`,
    {
      headers: {
        "x-signature": signature(id, requestId, ts),
        "x-request-id": requestId,
      },
      data: { type: "order", data: { id: "ORDOTHER" } },
    },
  );
  expect(response.status()).toBe(400);
});
