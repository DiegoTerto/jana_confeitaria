import { mergeTests } from "@playwright/test";
import { test as adminTest } from "./fixtures";
import {
  test as customerTest,
  expect,
  isolatedSupabase,
} from "./customer-fixtures";
const test = mergeTests(adminTest, customerTest);
test.skip(
  !isolatedSupabase,
  "Requer Supabase isolado com migrations aplicadas.",
);

for (const decision of ["approve", "refuse"] as const) {
  test(`administradora edita solicitação e ${decision === "approve" ? "aprova" : "recusa"} sem iniciar cobrança`, async ({
    page,
    browser,
    baseURL,
    customerSession,
    orderProducts,
    adminAccount,
  }) => {
    void customerSession;
    await page.goto("/");
    await page
      .getByRole("article")
      .filter({
        has: page.getByRole("heading", {
          name: orderProducts.cake,
          exact: true,
        }),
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
    const orderName = await page
      .getByRole("heading", { name: /^Pedido / })
      .textContent();
    const admin = await browser.newPage({ baseURL });
    try {
      await admin.goto("/admin/login");
      await admin
        .getByLabel("E-mail", { exact: true })
        .fill(adminAccount.email);
      await admin
        .getByLabel("Senha", { exact: true })
        .fill(adminAccount.password);
      await admin.getByRole("button", { name: "Entrar", exact: true }).click();
      await admin.goto("/admin/pedidos");
      await admin
        .getByRole("link", { name: `Abrir ${orderName}`, exact: true })
        .click();
      await admin
        .getByLabel(`Quantidade de ${orderProducts.cake}`, { exact: true })
        .fill("2");
      await admin
        .getByLabel(`Quantidade de ${orderProducts.sweets}`, { exact: true })
        .fill("1");
      await admin.getByLabel("Entrega", { exact: true }).check();
      await admin
        .getByLabel("Endereço para entrega", { exact: true })
        .fill("Rua negociada, 45");
      await admin
        .getByLabel("Valor final negociado (R$)", { exact: true })
        .fill("170,00");
      await admin
        .getByRole("button", { name: "Salvar alterações", exact: true })
        .click();
      await expect(admin.getByRole("status")).toHaveText("Alterações salvas.");
      await admin.reload();
      await expect(
        admin.getByLabel("Valor final negociado (R$)", { exact: true }),
      ).toHaveValue("170.00");
      const stale = await admin.context().newPage();
      await stale.goto(admin.url());
      await admin
        .getByRole("button", {
          name: decision === "approve" ? "Aprovar pedido" : "Recusar pedido",
          exact: true,
        })
        .click();
      await expect(
        admin.getByText(
          decision === "approve" ? "Aguardando pagamento" : "Recusado",
          { exact: true },
        ),
      ).toBeVisible();
      await expect(
        admin.getByRole("button", { name: "Salvar alterações", exact: true }),
      ).toHaveCount(0);
      await stale
        .getByLabel("Valor final negociado (R$)", { exact: true })
        .fill("999,00");
      await stale
        .getByRole("button", { name: "Salvar alterações", exact: true })
        .click();
      await expect(stale.getByRole("alert")).toContainText(
        "O pedido pode já ter sido decidido.",
      );
      await stale.close();
      await page.reload();
      await expect(
        page.getByText(
          decision === "approve" ? "Aguardando pagamento" : "Recusado",
          { exact: true },
        ),
      ).toBeVisible();
      await expect(
        page.getByText("Estimativa no envio: R$ 80,00", { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByText("Valor final: R$ 170,00", { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByText(`2 × ${orderProducts.cake}`, { exact: false }),
      ).toBeVisible();
      await expect(
        page.getByText(`1 × ${orderProducts.sweets}`, { exact: false }),
      ).toBeVisible();
      await expect(
        page.getByText("Endereço: Rua negociada, 45", { exact: true }),
      ).toBeVisible();
      await expect(page.getByRole("link", { name: /Pagar/ })).toHaveCount(0);
    } finally {
      await admin.close();
    }
  });
}
