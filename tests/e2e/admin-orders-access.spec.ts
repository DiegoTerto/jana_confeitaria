import { test, expect } from "@playwright/test";
test("visitante não acessa a análise administrativa", async ({ page }) => {
  await page.goto("/admin/pedidos");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(
    page.getByRole("heading", { name: "Entrar no painel" }),
  ).toBeVisible();
});
