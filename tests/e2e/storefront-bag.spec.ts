import { test, expect } from "@playwright/test";

test.skip(Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL), "Usa o cardápio oficial local, sem Supabase.");

test("detalhes permanecem abertos no ciclo de efeitos de desenvolvimento e podem reabrir", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Ver detalhes de Frutas vermelhas", exact: true });
  const details = page.getByRole("dialog", { name: "Frutas vermelhas", exact: true });
  for (let attempt = 0; attempt < 2; attempt++) {
    await trigger.click();
    await expect(details).toBeVisible();
    await expect(details).toContainText(/R\$\s*55,00/);
    await expect(details.getByRole("button", { name: "Adicionar à encomenda", exact: true })).toBeEnabled();
    await page.keyboard.press("Escape");
    await expect(details).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
});

test("seleção local pode ser adicionada, revista e removida sem gerar pedidos reais", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Ver detalhes de Frutas vermelhas", exact: true }).click();
  const details = page.getByRole("dialog", { name: "Frutas vermelhas", exact: true });
  await details.getByRole("button", { name: "Adicionar à encomenda", exact: true }).click();
  await expect(details).toContainText("1 na sua sacola");
  await details.getByRole("link", { name: "Ver minha encomenda", exact: true }).click();
  await expect(page).toHaveURL(/\/carrinho$/);
  await expect(page.getByText("Frutas vermelhas", { exact: true })).toBeVisible();
  await expect(page.getByText(/Total estimado:.*55,00/)).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Quantidade de Frutas vermelhas", { exact: true })).toHaveValue("1");
  await expect(page.getByRole("button", { name: "Enviar solicitação", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Revisar solicitação", exact: true })).toHaveCount(0);
  const storage = await page.evaluate(() => ({
    live: JSON.parse(sessionStorage.getItem("jana-encomenda-v1") || "{}").items || {},
    local: JSON.parse(sessionStorage.getItem("jana-selecao-cardapio-v1") || "{}").items || {},
  }));
  expect(Object.keys(storage.live).filter((id) => id.startsWith("official-"))).toEqual([]);
  expect(storage.local["official-10"]).toBe(1);
  await page.getByRole("button", { name: "Remover Frutas vermelhas", exact: true }).click();
  await expect(page.getByText("Sua encomenda ainda está vazia.")).toBeVisible();
});
