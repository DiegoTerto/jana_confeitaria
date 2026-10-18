# 05: Gerar o PIX e confirmar o pagamento

**What to build:** após a aprovação, a administradora gera uma cobrança PIX pelo valor final do pedido; o cliente pode abri-la no site ou receber o link manualmente, e o site registra o pagamento quando o Mercado Pago o confirma.

**Blocked by:** 04: Analisar e decidir pedidos.

**Status:** ready-for-human

**Resolution:** resolved

**Validation:** pending isolated Supabase configuration

- [x] A administradora consegue gerar, para um pedido aprovado, um checkout do Mercado Pago que aceite PIX e cobre o valor final aprovado.
- [x] O link e a referência do pagamento ficam associados ao pedido; a área “Meus pedidos” permite ao cliente abrir o link enquanto o pagamento estiver pendente.
- [x] O sistema valida a assinatura dos webhooks do Mercado Pago antes de processar eventos de pagamento.
- [x] Um pagamento confirmado pelo Mercado Pago atualiza automaticamente o pedido para “pago”; o retorno do navegador ao site, sozinho, não confirma pagamento.
- [x] Notificações repetidas do Mercado Pago não criam cobranças nem transições duplicadas.

## Answer

Implementado PIX via Orders API do Checkout Pro, usando somente o valor final aprovado. Reserva única por pedido congela o payload e uma chave de idempotência; a confirmação da referência e a transição de pagamento são RPCs exclusivas do servidor. O painel gera e permite copiar o link; o cliente acessa o link enquanto aguarda pagamento. A resposta é validada por referência, vendedor, BRL, valor e URL HTTPS oficial antes de liberar o checkout.

Webhook público valida HMAC-SHA256 e a referência assinada antes de acessar serviços. Consulta a Order e exige status processed/accredited e transação PIX com valores exatos. Retorno de navegador não confirma pagamento. Eventos pendentes não são descartados por um identificador; notificações confirmadas repetidas resultam em uma única transição durável.

TDD: POST sem assinatura retornou 404 no red; após implementação retornou 401. TypeScript e build passaram. Suite E2E com mock externo iniciado: 8 passaram e 9 ficaram explicitamente ignorados por ausência de Supabase isolado. Estão preparados cenários de geração não aprovada, retry após falha da resposta, valor/moeda/vendedor/referência/meio divergentes, retorno sem confirmação, pagamento assinado e evento repetido. A jornada com persistência e a API real do Mercado Pago não foram executadas nesta sessão. Configuração e limites em docs/payments.md.
