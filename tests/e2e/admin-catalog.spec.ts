import { test, expect, isolatedSupabase } from "./fixtures";
test.skip(
  !isolatedSupabase,
  "Requer Supabase isolado com migrations aplicadas.",
);
test("administradora cadastra e edita produto refletido na busca móvel do catálogo", async ({
  page,
  adminAccount,
}) => {
  const name = `Bolo E2E ${crypto.randomUUID()}`;
  await page.goto("/admin/login");
  await page.getByLabel("E-mail", { exact: true }).fill(adminAccount.email);
  await page.getByLabel("Senha", { exact: true }).fill(adminAccount.password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.goto("/admin/produtos/novo");
  await page.getByLabel("Nome", { exact: true }).fill(name);
  await page
    .getByLabel("Descrição", { exact: true })
    .fill("Chocolate artesanal para compartilhar.");
  await page.getByLabel("Preço (R$)", { exact: true }).fill("95,00");
  await page.getByRole("button", { name: "Salvar produto" }).click();
  await expect(page.getByRole("status")).toHaveText("Produto salvo.");
  await page.getByRole("link", { name: `Editar ${name}`, exact: true }).click();
  await page.getByLabel("Preço (R$)", { exact: true }).fill("105,50");
  await page
    .getByLabel("Descrição", { exact: true })
    .fill("Receita atualizada com chocolate.");
  await page.getByLabel("Foto (opcional)", { exact: true }).setInputFiles({
    name: "bolo.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a14QAAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await page.getByRole("button", { name: "Salvar produto" }).click();
  await expect(page.getByRole("status")).toHaveText("Produto salvo.");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByLabel("Buscar no catálogo", { exact: true }).fill(name);
  const product = page
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name, exact: true }) });
  await expect(product).toContainText("Receita atualizada com chocolate.");
  await expect(product).toContainText(/R\$\s*105,50/);
  await expect(product.getByRole("img", { name, exact: true })).toBeVisible();
  await page
    .getByLabel("Buscar no catálogo", { exact: true })
    .fill("inexistente-" + crypto.randomUUID());
  await expect(page.getByRole("status")).toHaveText(
    "Nenhum produto encontrado. Experimente outra busca.",
  );
  await page.getByRole("button", { name: "Limpar busca" }).click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
});
