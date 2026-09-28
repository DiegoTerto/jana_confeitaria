# 05: Gerar o PIX e confirmar o pagamento

**What to build:** após a aprovação, a administradora gera uma cobrança PIX pelo valor final do pedido; o cliente pode abri-la no site ou receber o link manualmente, e o site registra o pagamento quando o Mercado Pago o confirma.

**Blocked by:** 04: Analisar e decidir pedidos.

**Status:** ready-for-agent

- [ ] A administradora consegue gerar, para um pedido aprovado, um checkout do Mercado Pago que aceite PIX e cobre o valor final aprovado.
- [ ] O link e a referência do pagamento ficam associados ao pedido; a área “Meus pedidos” permite ao cliente abrir o link enquanto o pagamento estiver pendente.
- [ ] O sistema valida a assinatura dos webhooks do Mercado Pago antes de processar eventos de pagamento.
- [ ] Um pagamento confirmado pelo Mercado Pago atualiza automaticamente o pedido para “pago”; o retorno do navegador ao site, sozinho, não confirma pagamento.
- [ ] Notificações repetidas do Mercado Pago não criam cobranças nem transições duplicadas.
