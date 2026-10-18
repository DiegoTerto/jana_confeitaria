# 04: Analisar e decidir pedidos

**What to build:** a administradora consegue revisar as solicitações, negociar diretamente com o cliente, ajustar o pedido e registrar a aprovação ou recusa; o cliente acompanha o status atualizado no site.

**Blocked by:** 03: Enviar uma solicitação de encomenda.

**Status:** ready-for-human

**Resolution:** resolved

**Validation:** pending isolated Supabase configuration

- [x] A administradora autenticada consegue consultar as solicitações em análise e abrir seus detalhes.
- [x] Durante a análise, a administradora consegue alterar os produtos, quantidades, modalidade de recebimento, endereço de entrega e valor final do pedido.
- [x] A administradora consegue aprovar um pedido, que passa a aguardar pagamento, ou recusá-lo.
- [x] A área “Meus pedidos” mostra o status e o valor atualizado para o cliente autenticado.
- [x] Aprovação e recusa não enviam mensagens automáticas pelo WhatsApp; a administradora conversa com o cliente por conta própria.

## Answer

Implementado painel protegido em `/admin/pedidos` e detalhes em `/admin/pedidos/[id]` com contato manual, produtos, quantidades, modalidade, endereço e valor final negociado. A RPC `review_order` verifica a administradora, bloqueia o pedido e aceita somente estado `analysis`; salvar mantém análise, aprovar confirma valor final positivo e passa a `awaiting_payment`, recusar registra `refused` sem aplicar alterações ainda não salvas. Nenhuma mensagem ou cobrança automática. Não há políticas de UPDATE direto nem transição administrativa para pago.

`subtotal_cents`, `delivery_fee_cents` e `estimated_total_cents` permanecem snapshots originais. O painel distingue estimativa original e acordo final; Meus pedidos já apresenta os itens atuais, status e valor final. Após a decisão, a RPC rejeita edições, inclusive formulários antigos abertos em outra aba.

Validação: teste navegador observou red para acesso visitante antes da rota existir; suíte após implementação passou com 5 testes e 8 cenários ignorados por falta de Supabase isolado. TypeScript e build de produção passaram. Testes administrativos preparados usam a jornada pública para salvar edição, aprovar/recusar, conferir dados na conta cliente e rejeitar uma edição antiga após decisão. Persistência, RPC/RLS e concorrência ainda precisam ser executadas na instância isolada; não foram validadas com serviços nesta sessão. WhatsApp segue adiado.
