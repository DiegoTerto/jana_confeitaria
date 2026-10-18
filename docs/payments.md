# PIX e confirmação Mercado Pago

Aplicar a migration `20261003050000_payments.sql` depois das anteriores. Preencher somente no servidor:

- `APP_URL`: origem HTTPS publicada da loja; as três URLs de retorno levam a `/meus-pedidos`.
- `MERCADO_PAGO_ACCESS_TOKEN`: access token da conta vendedora com PIX habilitado.
- `MERCADO_PAGO_SELLER_ID`: identificador dessa mesma conta, usado para conferir a resposta da API.
- `MERCADO_PAGO_WEBHOOK_SECRET`: segredo de assinatura criado no painel Webhooks do Mercado Pago.
- `SUPABASE_SERVICE_ROLE_KEY`: chave do servidor que permite persistir a referência e registrar a confirmação.

Configurar o tópico **Order (Mercado Pago)** / `orders_v2` no painel, apontando para `https://SEU_DOMINIO/api/mercado-pago/webhook`. A notificação deve incluir `data.id` na query e os headers `x-signature` e `x-request-id`. O backend valida HMAC-SHA256 antes de consultar Supabase ou Mercado Pago. [Notificações oficiais](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/notifications).

A administradora aprova o pedido e clica em **Gerar PIX**. A cobrança usa o valor final, com um único item agregado ao acordo. A API de Orders do Checkout Pro exclui todos os IDs encontrados diferentes de PIX e todos os tipos diferentes de transferência bancária, incluindo dinheiro em conta. O comprador vê apenas o link validado para HTTPS no domínio brasileiro oficial. [Criação de order](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/create-order), [exclusão de meios](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/additional-settings/exclude-payment-methods).

A reserva mantém uma chave de idempotência e o payload inicial. Uma falha de conexão ou de persistência pode ser repetida por **Gerar PIX** para recuperar a mesma cobrança. Aprovação, geração e confirmação são operações distintas. O retorno do navegador, inclusive com `status=approved`, não muda o estado do pedido.

Uma notificação autenticada consulta `/v1/orders/{id}`. O pedido muda para pago somente com order e transação PIX `processed/accredited`, valor total e pago exatos em centavos, moeda BRL, vendedor esperado e referências correspondentes. Atualizações pendentes não bloqueiam notificações posteriores; confirmações repetidas não repetem a transição nem alteram sua data. [Status da order](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/payment-management/status/order-status).

## Testes sem cobrança real

A suíte pode iniciar um simulador externo local com `E2E_MP_MOCK=true` e `E2E_SUPABASE_ISOLATED=true`, além das credenciais de uma instância Supabase isolada com migrations aplicadas. `E2E_PORT` controla a porta da aplicação e `E2E_MP_PORT` a do simulador; elas devem ser diferentes. Rodar `pnpm test:e2e`. O simulador fornece os meios disponíveis, cria Orders idempotentes e permite ao teste simular estados de pagamento; nenhum pagamento real é gerado.

O override `E2E_MERCADO_PAGO_API_URL` só funciona em desenvolvimento, com a flag de instância isolada e origem HTTP de loopback. Produção usa a API oficial. Não há endpoint de autenticação de teste na aplicação: a infraestrutura cria sessões Supabase reais de clientes e administradora.

Sem essas credenciais, os cenários de persistência e jornada PIX ficam explicitamente ignorados. Os testes públicos de assinatura inválida e referência divergente continuam executáveis sem serviços. Nesta implementação, a API real do Mercado Pago e a jornada Supabase não foram executadas.
