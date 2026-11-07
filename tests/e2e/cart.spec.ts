import { test, expect } from "@playwright/test";
test("rota antiga de acesso leva diretamente à encomenda sem exigir conta", async ({
  page,
}) => {
  await page.goto("/acesso");
  await expect(page).toHaveURL(/\/carrinho$/);
  await expect(
    page.getByRole("heading", { name: "Minha encomenda" }),
  ).toBeVisible();
  await expect(page.getByText("Sua encomenda ainda está vazia.")).toBeVisible();
});
