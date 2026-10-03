import { createHmac, randomUUID } from "node:crypto";
import { test, expect, isolatedSupabase } from "./customer-fixtures";
const enabled = isolatedSupabase && process.env.E2E_MP_MOCK === "true";
test.skip(
  !enabled,
  "Requer Supabase isolado e E2E_MP_MOCK=true; a API externa é simulada.",
);
test("cliente acompanha análise, PIX exclusivo e confirmação assinada sem efeitos duplicados", async ({
  page,
  browser,
  baseURL,
  request,
  customerSession,
  orderProducts,
  adminAccount,
}) => {
  test.setTimeout(120_000);
  void customerSession;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("article")
    .filter({
      has: page.getByRole("heading", { name: orderProducts.cake, exact: true }),
    })
    .getByRole("button", { name: "Adicionar à encomenda" })
    .click();
  await page.getByRole("link", { name: "Ver minha encomenda" }).click();
  const date = await page
    .getByLabel("Data desejada", { exact: true })
    .locator("option")
    .nth(1)
    .getAttribute("value");
  await page.getByLabel("Data desejada", { exact: true }).selectOption(date!);
  await page.getByRole("button", { name: "Revisar solicitação" }).click();
  await page.getByRole("button", { name: "Enviar solicitação" }).click();
  await expect(page).toHaveURL(/\/meus-pedidos/);
  const heading = await page
    .getByRole("heading", { name: /^Pedido / })
    .textContent();
  const admin = await browser.newPage({ baseURL });
  try {
    await admin.goto("/admin/login");
    await admin.getByLabel("E-mail", { exact: true }).fill(adminAccount.email);
    await admin
      .getByLabel("Senha", { exact: true })
      .fill(adminAccount.password);
    await admin.getByRole("button", { name: "Entrar", exact: true }).click();
    await admin.goto("/admin/pedidos");
    await admin
      .getByRole("link", { name: `Abrir ${heading}`, exact: true })
      .click();
    await expect(
      admin.getByRole("button", { name: "Gerar PIX", exact: true }),
    ).toBeDisabled();
    const blockedGeneration = admin.getByRole("button", {
      name: "Gerar PIX",
      exact: true,
    });
    await blockedGeneration.evaluate((button) =>
      button.removeAttribute("disabled"),
    );
    await blockedGeneration.click();
    await expect(admin.getByRole("alert")).toHaveText(
      "A cobrança exige um pedido aprovado com valor final.",
    );
    await admin
      .getByLabel(`Quantidade de ${orderProducts.cake}`, { exact: true })
      .fill("2");
    await admin.getByLabel("Entrega", { exact: true }).check();
    await admin
      .getByLabel("Endereço para entrega", { exact: true })
      .fill("Rua do acordo, 50");
    await admin
      .getByLabel("Valor final negociado (R$)", { exact: true })
      .fill("170,00");
    await admin
      .getByRole("button", { name: "Aprovar pedido", exact: true })
      .click();
    await expect(
      admin.getByText("Aguardando pagamento", { exact: true }),
    ).toBeVisible();
    const mockBase = `http://127.0.0.1:${process.env.E2E_MP_PORT || "3106"}`;
    expect(
      (
        await request.post(`${mockBase}/__control/fail-next-creation-reply`)
      ).status(),
    ).toBe(200);
    await admin.getByRole("button", { name: "Gerar PIX", exact: true }).click();
    await expect(admin.getByRole("alert")).toHaveText(
      "Não foi possível gerar o PIX. Verifique a configuração e tente novamente.",
    );
    await admin.getByRole("button", { name: "Gerar PIX", exact: true }).click();
    const checkout = admin.getByLabel("Link do PIX", { exact: true });
    await expect(checkout).toHaveValue(
      /^https:\/\/www\.mercadopago\.com\.br\/checkout\//,
    );
    const link = await checkout.inputValue();
    const remoteId = new URL(link).searchParams.get("order_id")!;
    const orderId = new URL(admin.url()).pathname.split("/").at(-1)!;
    await admin.reload();
    await expect(admin.getByLabel("Link do PIX", { exact: true })).toHaveValue(
      link,
    );
    await page.goto("/meus-pedidos?status=approved&collection_status=approved");
    await expect(
      page.getByText("Aguardando pagamento", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Valor final: R$ 170,00", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Pagar com PIX", exact: true }),
    ).toHaveAttribute("href", link);
    const endpoint = `/api/mercado-pago/webhook?data.id=${remoteId}&type=order`;
    const notification = { type: "order", data: { id: remoteId } };
    expect(
      (await request.post(endpoint, { data: notification })).status(),
    ).toBe(401);
    expect(
      (
        await request.post(endpoint, {
          headers: {
            "x-signature": `ts=1742505638683,v1=${"0".repeat(64)}`,
            "x-request-id": "bad-signature",
          },
          data: notification,
        })
      ).status(),
    ).toBe(401);
    const valid = {
      id: remoteId,
      type: "online",
      processing_mode: "manual",
      external_reference: orderId,
      status: "processed",
      status_detail: "accredited",
      total_amount: "170.00",
      total_paid_amount: "170.00",
      currency: "BRL",
      user_id: "123456",
      transactions: {
        payments: [
          {
            amount: "170.00",
            paid_amount: "170.00",
            status: "processed",
            status_detail: "accredited",
            payment_method: { id: "pix", type: "bank_transfer" },
          },
        ],
      },
    };
    const mockUrl = `http://127.0.0.1:${process.env.E2E_MP_PORT || "3106"}/__control/order/${remoteId}`;
    async function notify() {
      const requestId = randomUUID(),
        ts = String(Date.now());
      const hash = createHmac(
        "sha256",
        process.env.MERCADO_PAGO_WEBHOOK_SECRET!,
      )
        .update(
          `id:${remoteId.toLowerCase()};request-id:${requestId};ts:${ts};`,
        )
        .digest("hex");
      return request.post(endpoint, {
        headers: {
          "x-signature": `ts=${ts},v1=${hash}`,
          "x-request-id": requestId,
        },
        data: notification,
      });
    }
    const invalid = [
      {
        ...valid,
        status: "created",
        status_detail: "created",
        total_paid_amount: "0.00",
      },
      { ...valid, total_amount: "169.99" },
      { ...valid, currency: "USD" },
      { ...valid, user_id: "654321" },
      { ...valid, external_reference: randomUUID() },
      {
        ...valid,
        transactions: {
          payments: [
            {
              ...valid.transactions.payments[0],
              payment_method: { id: "visa", type: "credit_card" },
            },
          ],
        },
      },
    ];
    for (const remote of invalid) {
      expect((await request.put(mockUrl, { data: remote })).status()).toBe(200);
      const response = await notify();
      expect(response.status()).toBe(200);
      expect(await response.json()).toMatchObject({ paid: false });
      await page.reload();
      await expect(
        page.getByText("Aguardando pagamento", { exact: true }),
      ).toBeVisible();
    }
    expect((await request.put(mockUrl, { data: valid })).status()).toBe(200);
    const paid = await notify();
    expect(paid.status()).toBe(200);
    expect(await paid.json()).toMatchObject({ paid: true, changed: true });
    await page.reload();
    await expect(page.getByText("Pago", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Pagar com PIX", exact: true }),
    ).toHaveCount(0);
    const duplicate = await notify();
    expect(await duplicate.json()).toMatchObject({
      paid: true,
      changed: false,
    });
    await page.reload();
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(page.getByText("Pago", { exact: true })).toBeVisible();
  } finally {
    await admin.close();
  }
});
