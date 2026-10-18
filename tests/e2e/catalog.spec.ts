import { test, expect } from "@playwright/test";

test("catálogo informa configuração pendente sem apresentar produtos fictícios", async ({
  page,
}) => {
  test.skip(
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    "Cenário sem configuração Supabase.",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Nosso catálogo" }),
  ).toBeVisible();
  await expect(
    page.getByText("O catálogo aguarda a configuração da loja."),
  ).toBeVisible();
  await expect(
    page.getByText("Você não paga ao enviar a solicitação."),
  ).toBeVisible();
});

test("visitante não acessa manutenção dos produtos", async ({ page }) => {
  await page.goto("/admin/produtos/novo");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(
    page.getByRole("heading", { name: "Entrar no painel" }),
  ).toBeVisible();
});
