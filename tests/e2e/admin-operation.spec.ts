import { test, expect, isolatedSupabase } from "./fixtures";
test.skip(
  !isolatedSupabase,
  "Requer Supabase isolado com migrations aplicadas.",
);
test("administradora configura a operação e encontra valores salvos ao retornar", async ({
  page,
  adminAccount,
}) => {
  test.skip(
    !isolatedSupabase,
    "Requer Supabase isolado com migrations aplicadas.",
  );
  await page.goto("/admin/login");
  await page.getByLabel("E-mail", { exact: true }).fill(adminAccount.email);
  await page.getByLabel("Senha", { exact: true }).fill(adminAccount.password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Configurações da operação" }),
  ).toBeVisible();
  await expect(
    page.getByLabel("Taxa de entrega (R$)", { exact: true }),
  ).toHaveValue("15.00");
  await expect(
    page.getByLabel("Segunda-feira aberto", { exact: true }),
  ).not.toBeChecked();
  await expect(
    page.getByLabel("Terça-feira aberto", { exact: true }),
  ).toBeChecked();
  await page.getByLabel("Taxa de entrega (R$)", { exact: true }).fill("22,50");
  await page.getByLabel("Segunda-feira aberto", { exact: true }).check();
  await page
    .getByLabel("Abertura — Segunda-feira", { exact: true })
    .fill("09:00");
  await page.getByRole("button", { name: "Salvar configurações" }).click();
  await expect(page.getByRole("status")).toHaveText("Configurações salvas.");
  await page.reload();
  await expect(
    page.getByLabel("Taxa de entrega (R$)", { exact: true }),
  ).toHaveValue("22.50");
  await expect(
    page.getByLabel("Segunda-feira aberto", { exact: true }),
  ).toBeChecked();
  await expect(
    page.getByLabel("Abertura — Segunda-feira", { exact: true }),
  ).toHaveValue("09:00");
  // Restore shared isolated fixture defaults through the same public interface.
  await page.getByLabel("Taxa de entrega (R$)", { exact: true }).fill("15");
  await page.getByLabel("Segunda-feira aberto", { exact: true }).uncheck();
  await page
    .getByLabel("Abertura — Segunda-feira", { exact: true })
    .fill("08:00");
  await page.getByRole("button", { name: "Salvar configurações" }).click();
  await expect(page.getByRole("status")).toBeVisible();
});
