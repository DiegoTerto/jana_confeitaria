---
status: superseded by 0002
---

# Pedidos no WhatsApp e geração local de Pix

Para reduzir a operação e as integrações necessárias nesta fase, o app monta solicitações de encomenda e abre o WhatsApp com o resumo. A conversa é o registro operacional dos pedidos; a confeiteira confirma disponibilidade e valor antes de cobrar. Retiramos do escopo o painel administrativo, a autenticação de clientes, a persistência de pedidos e a confirmação automática de pagamentos previstas na versão anterior.

O gerador público em `/pix` usa a chave fixa configurada e o valor informado para produzir Pix Copia e Cola e QR Code estático, sem integração bancária nem histórico. A confeiteira confere o recebimento no banco. Essa escolha dispensa Mercado Pago, webhooks e autenticação de acesso pelo WhatsApp, aceitando que o app não saberá se a mensagem foi enviada, se o pedido foi fechado ou se o pagamento foi recebido. Catálogo e configurações ficam sob manutenção do desenvolvedor.

O responsável confirmou o entendimento consolidado e autorizou a implementação em 2026-10-18. O fluxo simplificado foi implementado, mantendo os dados reais de WhatsApp/Pix vazios por sua escolha. Nenhum dado ou recurso externo foi excluído.
