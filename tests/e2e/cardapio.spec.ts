import { test, expect } from "@playwright/test";
import { menu } from "../../src/lib/menu";

test("apresenta todas as seções e produtos do cardápio de Natal", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: /Um Natal feito/ }),
  ).toBeVisible();
  for (const section of menu) {
    const region = page.getByRole("region", { name: section.title });
    await expect(region).toBeVisible();
    await expect(region.getByRole("article")).toHaveCount(section.items.length);
  }
});

test("todas as fotos carregam", async ({ page }) => {
  await page.goto("/");
  const images = page.locator("main img");
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
  }
});

test("encomendas levam ao WhatsApp com o produto preenchido", async ({
  page,
}) => {
  await page.goto("/");
  const link = page.getByRole("link", {
    name: "Encomendar Cravejado (Mini chocotones) pelo WhatsApp",
  });
  const href = await link.getAttribute("href");
  expect(href).toMatch(/^https:\/\/wa\.me\/5544999302941\?text=/);
  expect(decodeURIComponent(href!.split("text=")[1])).toContain(
    "Mini chocotones · Cravejado",
  );
  await expect(link).toHaveAttribute("target", "_blank");
});

test("não há fluxo de pedido, carrinho ou login", async ({ page }) => {
  for (const path of ["/carrinho", "/pix", "/admin", "/meus-pedidos"]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
  }
});

test("celular sem rolagem horizontal", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test.describe("bolos & doces", () => {
  test("página separada com todas as seções", async ({ page }) => {
    const { cakes, byKg, sweets } = await import("../../src/lib/bolos-e-doces");
    await page.goto("/bolos-e-doces");
    await expect(
      page.getByRole("heading", { level: 1, name: /Bolos caseiros/ }),
    ).toBeVisible();
    for (const section of cakes) {
      const region = page.getByRole("region", { name: section.title });
      await expect(region.getByRole("article")).toHaveCount(
        section.items.length,
      );
    }
    await expect(
      page.getByRole("region", { name: byKg.title }).getByRole("listitem"),
    ).toHaveCount(byKg.items.length);
    await expect(
      page.getByRole("region", { name: "Docinhos" }).getByRole("article"),
    ).toHaveCount(sweets.length);
  });

  test("Natal continua sendo a página inicial e as duas se ligam", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Ver cardápio completo" }).click();
    await expect(page).toHaveURL(/\/bolos-e-doces$/);
    await page.getByRole("link", { name: "Ver cardápio de Natal" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: /Um Natal feito/ }),
    ).toBeVisible();
  });

  test("fotos carregam e celular sem rolagem horizontal", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/bolos-e-doces");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    // A foto do topo fica oculta no celular; as demais precisam carregar.
    for (const image of await page.locator("main img:visible").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(0);
    }
  });
});
