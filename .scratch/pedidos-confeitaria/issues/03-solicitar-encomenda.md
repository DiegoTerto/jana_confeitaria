# 03: Enviar uma solicitação de encomenda

**What to build:** um cliente acessa a conta com um código de uso único enviado pelo WhatsApp e envia uma solicitação com os produtos e a modalidade de recebimento desejados para a administradora analisar.

**Blocked by:**
- 01: Configurar a operação da confeitaria.
- 02: Gerenciar e buscar produtos no catálogo.

**Status:** ready-for-human

**Resolution:** resolved

**Validation:** pending isolated Supabase configuration

- [ ] O cliente pode solicitar e validar um código de acesso enviado ao número informado por meio da integração com WhatsApp Business.
- [x] O cliente consegue adicionar vários produtos ao pedido e escolher uma quantidade para cada produto.
- [x] O cliente informa somente a data desejada; datas com menos de dois dias de antecedência ou em dias fechados não podem ser selecionadas.
- [x] O cliente pode escolher retirada ou entrega; ao escolher entrega, deve informar o endereço, e o pedido recebe a taxa de entrega configurada.
- [x] O cliente revisa os itens e valores estimados antes de enviar a solicitação.
- [x] O pedido enviado fica com status “em análise” e aparece na área “Meus pedidos” do cliente.
- [x] Nenhum pagamento é iniciado durante o envio da solicitação.

## Comments

- 2026-10-02: protótipo visual descartável em `codex/prototype-catalogo-pedido`, arquivo `prototype/catalogo-pedido/index.html`. Permite comparar revisão em diálogo (A/B) e fluxo em etapas (C), com retirada/entrega e valores estimados. Contexto em `../prototype-visual.md`; integrações e acesso são simulados, implementação segue pendente.

## Answer

Implementado o escopo autorizado: carrinho responsivo de múltiplos itens, calendário somente com dias abertos e antecedência de dois dias de calendário, retirada/entrega com endereço e taxa, revisão e envio sem cobrança, consulta dos pedidos do proprietário. A RPC create_order valida sessão com telefone confirmado, datas e produtos, consulta preços no servidor, registra snapshots e impede duplicação com UUID por cliente e bloqueio transacional. RLS permite leitura do proprietário e da administradora; mutações diretas são proibidas.

WhatsApp foi explicitamente excluído pela pessoa responsável em 2026-10-02. O item de código de acesso fica desmarcado; novos clientes veem acesso indisponível e preservam o carrinho no navegador. As fixtures de teste provisionam sessões Supabase reais, sem rota de autenticação de teste na aplicação.

Verificação: tracer bullet navegador falhou pela ausência do link de retorno e passou após implementação; TypeScript e build passaram; suíte navegador: 4 passaram e 6 ignorados explicitamente por falta de Supabase isolado. A jornada real de solicitação/persistência não foi executada nesta sessão.
