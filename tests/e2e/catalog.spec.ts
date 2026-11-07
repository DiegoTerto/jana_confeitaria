import { test, expect } from "@playwright/test";

test("home mostra o cardápio e permite montar a sacola local sem enviar pedidos sem configuração", async ({
  page,
}) => {
  test.skip(
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    "Cenário sem configuração Supabase.",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "A vida pede um pouco mais de doçura." }),
  ).toBeVisible();
  await expect(
    page.getByText("Escolha os sabores do cardápio 2026 e monte sua sacola. O envio de pedidos pelo site estará disponível em breve."),
  ).toBeVisible();
  await expect(
    page.getByText("Você não paga ao enviar a solicitação."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Explorar os 48 sabores" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Adicionar à encomenda", exact: true })).toHaveCount(4);
  await expect(page.getByRole("button", { name: "Próxima proposta" })).toHaveCount(0);
  await page.getByRole("button", { name: "Ver detalhes de Merengue", exact: true }).click();
  const details = page.getByRole("dialog", { name: "Merengue", exact: true });
  await expect(details).toContainText(/R\$\s*89,00/);
  await expect(details.getByRole("button", { name: "Adicionar à encomenda" })).toBeEnabled();
  await page.keyboard.press("Escape");
  await expect(details).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Ver detalhes de Merengue", exact: true })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("cardápio oficial filtra por categoria e sabor sem acentos, distinguindo valores por kg", async ({ page }) => {
  test.skip(Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL), "Cenário sem configuração Supabase.");
  await page.goto("/?variant=B");
  await expect(page.getByRole("heading", { name: "A vida pede um pouco mais de doçura." })).toBeVisible();
  await page.getByRole("button", { name: "Explorar os 48 sabores" }).click();
  await expect(page.getByRole("article")).toHaveCount(48);
  await page.getByRole("group", { name: "Categorias do cardápio" }).getByRole("button", { name: "Gelados", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(5);
  await page.getByLabel("Buscar no catálogo", { exact: true }).fill("pao de mel");
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("article")).toContainText(/R\$\s*98,00\s*\/\s*kg/);
  await page.getByRole("button", { name: "Limpar busca" }).click();
  await expect(page.getByRole("article")).toHaveCount(48);
});

test("visitante não acessa manutenção dos produtos", async ({ page }) => {
  await page.goto("/admin/produtos/novo");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(
    page.getByRole("heading", { name: "Entrar no painel" }),
  ).toBeVisible();
});
