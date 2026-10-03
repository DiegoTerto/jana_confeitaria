import { test, expect, isolatedSupabase } from './customer-fixtures';
test.skip(!isolatedSupabase, 'Requer Supabase isolado com migrations aplicadas.');
test('cliente revisa vários produtos e envia entrega sem iniciar pagamento', async ({ page, customerSession, orderProducts }) => {
 void customerSession;
 await page.setViewportSize({ width: 390, height: 844 });
 await page.goto('/');
 await page.getByRole('article').filter({ has: page.getByRole('heading', { name: orderProducts.cake, exact: true }) }).getByRole('button', { name: 'Adicionar à encomenda' }).click();
 await page.getByRole('article').filter({ has: page.getByRole('heading', { name: orderProducts.sweets, exact: true }) }).getByRole('button', { name: 'Adicionar à encomenda' }).click();
 await page.getByRole('link', { name: 'Ver minha encomenda' }).click();
 await page.getByLabel(`Quantidade de ${orderProducts.sweets}`, { exact: true }).fill('2');
 await page.getByLabel('Entrega', { exact: true }).check();
 await page.getByLabel('Endereço para entrega', { exact: true }).fill('Rua das Flores, 120, São Paulo');
 // UI options expose only open dates with calendar notice, independent of SQL internals.
 const date = await page.getByLabel('Data desejada', { exact: true }).locator('option').nth(1).getAttribute('value');
 await page.getByLabel('Data desejada', { exact: true }).selectOption(date!);
 await page.getByRole('button', { name: 'Revisar solicitação' }).click();
 await expect(page.getByText('Total estimado: R$ 145,00', { exact: true })).toBeVisible();
 await page.getByRole('button', { name: 'Enviar solicitação' }).click();
 await expect(page).toHaveURL(/\/meus-pedidos/);
 await expect(page.getByText('Em análise', { exact: true })).toBeVisible();
 await expect(page.getByText('Rua das Flores, 120, São Paulo', { exact: false })).toBeVisible();
 await expect(page.getByRole('link', { name: /Pagar/ })).toHaveCount(0);
 await page.reload();
 await expect(page.getByText(orderProducts.cake, { exact: false })).toBeVisible();
});

test('visitante preserva itens ao encontrar acesso pelo WhatsApp adiado', async ({ page, orderProducts }) => {
 await page.goto('/');
 const cake = page.getByRole('article').filter({ has: page.getByRole('heading', { name: orderProducts.cake, exact: true }) });
 await cake.getByRole('button', { name: 'Adicionar à encomenda' }).click();
 await page.getByRole('link', { name: 'Ver minha encomenda' }).click();
 const date = await page.getByLabel('Data desejada', { exact: true }).locator('option').nth(1).getAttribute('value');
 await page.getByLabel('Data desejada', { exact: true }).selectOption(date!);
 await page.getByRole('button', { name: 'Revisar solicitação' }).click();
 await expect(page.getByText('Taxa de entrega: R$ 0,00', { exact: true })).toBeVisible();
 await page.getByRole('link', { name: 'Acessar para enviar' }).click();
 await expect(page.getByText('O acesso de clientes ainda está indisponível.', { exact: false })).toBeVisible();
 await page.getByRole('link', { name: 'Voltar para minha encomenda' }).click();
 await expect(page.getByText(orderProducts.cake, { exact: true })).toBeVisible();
 await expect(page.getByLabel(`Quantidade de ${orderProducts.cake}`, { exact: true })).toHaveValue('1');
 await expect(page.getByLabel('Data desejada', { exact: true })).toHaveValue(date!);
});

test('entrega sem endereço não avança para revisão', async ({ page, customerSession, orderProducts }) => {
 void customerSession;
 await page.goto('/');
 await page.getByRole('article').filter({ has: page.getByRole('heading', { name: orderProducts.cake, exact: true }) }).getByRole('button', { name: 'Adicionar à encomenda' }).click();
 await page.getByRole('link', { name: 'Ver minha encomenda' }).click();
 await page.getByLabel('Entrega', { exact: true }).check();
 const date = await page.getByLabel('Data desejada', { exact: true }).locator('option').nth(1).getAttribute('value');
 await page.getByLabel('Data desejada', { exact: true }).selectOption(date!);
 await page.getByRole('button', { name: 'Revisar solicitação' }).click();
 await expect(page.getByRole('alert')).toHaveText('Escolha produtos disponíveis, uma data aberta e informe o endereço para entrega.');
 await expect(page.getByRole('button', { name: 'Enviar solicitação' })).toHaveCount(0);
});
