import { test, expect } from "@playwright/test";
test("cliente encontra o carrinho preservado ao voltar do acesso pendente", async ({
  page,
}) => {
  await page.goto("/acesso");
  await expect(
    page.getByText("O acesso de clientes ainda está indisponível.", {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Voltar para minha encomenda" }).click();
  await expect(
    page.getByRole("heading", { name: "Minha encomenda" }),
  ).toBeVisible();
  await expect(page.getByText("Sua encomenda ainda está vazia.")).toBeVisible();
});
