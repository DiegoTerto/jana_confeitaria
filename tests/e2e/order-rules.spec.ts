import { test, expect, isolatedSupabase } from "./customer-fixtures";
test.skip(
  !isolatedSupabase,
  "Requer Supabase isolado com migrations aplicadas.",
);

test("antecedência usa dois dias de calendário de São Paulo e recusa amanhã no envio", async ({
  page,
  customerSession,
  orderProducts,
}) => {
  void customerSession;
  test.setTimeout(120_000);
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const tomorrow = new Date(`${today}T12:00:00Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const tomorrowDate = tomorrow.toISOString().slice(0, 10);
  const earliest = new Date(`${today}T12:00:00Z`);
  earliest.setUTCDate(earliest.getUTCDate() + 2);
  await page.goto("/");
  await page
    .getByRole("article")
    .filter({
      has: page.getByRole("heading", { name: orderProducts.cake, exact: true }),
    })
    .getByRole("button", { name: "Adicionar à encomenda" })
    .click();
  await page.getByRole("link", { name: "Ver minha encomenda" }).click();
  const dates = page.getByLabel("Data desejada", { exact: true });
  await expect(dates.locator(`option[value="${today}"]`)).toHaveCount(0);
  await expect(dates.locator(`option[value="${tomorrowDate}"]`)).toHaveCount(0);
  const options = await dates
    .locator("option")
    .evaluateAll((options) =>
      options
        .map((option) => (option as HTMLOptionElement).value)
        .filter(Boolean),
    );
  expect(options.length).toBeGreaterThan(0);
  expect(
    options.every((date) => date >= earliest.toISOString().slice(0, 10)),
  ).toBe(true);
  await dates.selectOption(options[0]);
  await page.getByRole("button", { name: "Revisar solicitação" }).click();
  // Tamper the HTML form to exercise server validation through the browser boundary.
  await page.locator('input[name="desired_date"]').evaluate((element, date) => {
    (element as HTMLInputElement).value = date;
  }, tomorrowDate);
  await page.getByRole("button", { name: "Enviar solicitação" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "Não foi possível enviar. Revise a disponibilidade da data e dos produtos e tente novamente.",
  );
  await page.goto("/meus-pedidos");
  await expect(
    page.getByText("Você ainda não enviou nenhuma solicitação."),
  ).toBeVisible();
});

test("taxa configurada pela administradora aplica 22,50 na entrega e zero na retirada móvel", async ({
  page,
  browser,
  baseURL,
  customerSession,
  adminAccount,
  orderProducts,
}) => {
  void customerSession;
  test.setTimeout(120_000);
  const admin = await browser.newPage({ baseURL });
  let originalFee: string | null = null;
  try {
    await admin.goto("/admin/login");
    await admin.getByLabel("E-mail", { exact: true }).fill(adminAccount.email);
    await admin
      .getByLabel("Senha", { exact: true })
      .fill(adminAccount.password);
    await admin.getByRole("button", { name: "Entrar", exact: true }).click();
    const fee = admin.getByLabel("Taxa de entrega (R$)", { exact: true });
    originalFee = await fee.inputValue();
    await fee.fill("22,50");
    await admin.getByRole("button", { name: "Salvar configurações" }).click();
    await expect(admin.getByRole("status")).toHaveText("Configurações salvas.");
    await page.setViewportSize({ width: 390, height: 844 });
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
    await expect(
      page.getByText("Taxa de entrega: R$ 0,00", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Total estimado: R$ 80,00", { exact: true }),
    ).toBeVisible();
    const pickupDate = await page
      .getByLabel("Data desejada", { exact: true })
      .locator("option")
      .nth(1)
      .getAttribute("value");
    await page
      .getByLabel("Data desejada", { exact: true })
      .selectOption(pickupDate!);
    await page.getByRole("button", { name: "Revisar solicitação" }).click();
    await page.getByRole("button", { name: "Enviar solicitação" }).click();
    await expect(page).toHaveURL(/\/meus-pedidos/);
    await expect(
      page.getByText("Estimativa no envio: R$ 80,00", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Taxa de entrega estimada: R$ 0,00", { exact: true }),
    ).toBeVisible();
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
    await page.getByLabel("Entrega", { exact: true }).check();
    await page
      .getByLabel("Endereço para entrega", { exact: true })
      .fill("Rua teste de taxa, 22");
    const date = await page
      .getByLabel("Data desejada", { exact: true })
      .locator("option")
      .nth(1)
      .getAttribute("value");
    await page.getByLabel("Data desejada", { exact: true }).selectOption(date!);
    await page.getByRole("button", { name: "Revisar solicitação" }).click();
    await expect(
      page.getByText("Taxa de entrega: R$ 22,50", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Total estimado: R$ 102,50", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Enviar solicitação" }).click();
    await expect(page).toHaveURL(/\/meus-pedidos/);
    await expect(
      page.getByText("Estimativa no envio: R$ 102,50", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Taxa de entrega estimada: R$ 22,50", { exact: true }),
    ).toBeVisible();
  } finally {
    if (originalFee !== null) {
      await admin.goto("/admin/configuracoes");
      await admin
        .getByLabel("Taxa de entrega (R$)", { exact: true })
        .fill(originalFee);
      await admin.getByRole("button", { name: "Salvar configurações" }).click();
      await expect(admin.getByRole("status")).toHaveText(
        "Configurações salvas.",
      );
    }
    await admin.close();
  }
});
