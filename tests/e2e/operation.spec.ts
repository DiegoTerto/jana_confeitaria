import { test, expect } from "@playwright/test";
test("visitante não consegue acessar configurações administrativas", async ({
  page,
}) => {
  await page.goto("/admin/configuracoes");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(
    page.getByRole("heading", { name: "Entrar no painel" }),
  ).toBeVisible();
});
