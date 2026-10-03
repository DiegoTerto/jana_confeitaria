# 03: Enviar uma solicitação de encomenda

**What to build:** um cliente acessa a conta com um código de uso único enviado pelo WhatsApp e envia uma solicitação com os produtos e a modalidade de recebimento desejados para a administradora analisar.

**Blocked by:**
- 01: Configurar a operação da confeitaria.
- 02: Gerenciar e buscar produtos no catálogo.

**Status:** ready-for-agent

- [ ] O cliente pode solicitar e validar um código de acesso enviado ao número informado por meio da integração com WhatsApp Business.
- [ ] O cliente consegue adicionar vários produtos ao pedido e escolher uma quantidade para cada produto.
- [ ] O cliente informa somente a data desejada; datas com menos de dois dias de antecedência ou em dias fechados não podem ser selecionadas.
- [ ] O cliente pode escolher retirada ou entrega; ao escolher entrega, deve informar o endereço, e o pedido recebe a taxa de entrega configurada.
- [ ] O cliente revisa os itens e valores estimados antes de enviar a solicitação.
- [ ] O pedido enviado fica com status “em análise” e aparece na área “Meus pedidos” do cliente.
- [ ] Nenhum pagamento é iniciado durante o envio da solicitação.

## Comments

- 2026-10-02: protótipo visual descartável em `codex/prototype-catalogo-pedido`, arquivo `prototype/catalogo-pedido/index.html`. Permite comparar revisão em diálogo (A/B) e fluxo em etapas (C), com retirada/entrega e valores estimados. Contexto em `../prototype-visual.md`; integrações e acesso são simulados, implementação segue pendente.
