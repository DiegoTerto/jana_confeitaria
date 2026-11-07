# Adotar a versão A como base do site

Status: ready-for-human
Resolution: resolved
Validation: visual validado localmente; integração com loja real requer as credenciais já pendentes do projeto
Type: task

## Pedido

“Gostei da versão A, vamos seguir com ela como base para o site.”

Escolha validada em 2026-11-06: A / Doce ateliê, com creme, terracota, fotografia de bolo em arco, títulos serifados e navegação limpa.

## Fonte primária

Protótipo completo preservado em `codex/prototipo-confeitaria-2026`, commit `877de87`, pasta `src/app/home-prototype/` e issue `.scratch/prototipo-confeitaria-2026/issues/01-direcao-visual.md`.

Implementação: branch `codex/site-doce-atelie`, baseada na aplicação `codex/implementar-pedidos`, sem trazer as variantes perdedoras.

## Escopo

- [x] Reescrever A como home padrão em desenvolvimento e produção.
- [x] Adotar cabeçalho e rodapé coerentes, preservando acesso à encomenda, pedidos e painel.
- [x] Preservar catálogo oficial para consulta quando a loja não estiver configurada.
- [x] Usar produtos, preços e fotos administrados pelo backend para a encomenda real.
- [x] Manter regras de pedido, autenticação e pagamento existentes.
- [x] Remover variantes B/C e seletor do código da implementação.
- [x] Conferir computador, celular, busca, detalhes e navegação.

Sem alterar banco de dados, políticas de pagamento ou publicar o site nesta etapa.

## Answer

Direção A adotada na home `/`, com componentes reescritos em `src/components/storefront/` e estilos CSS Modules. Não há seleção de variante ou dependência de desenvolvimento. URLs antigas com `?variant=` também abrem a home adotada.

Cabeçalho e rodapé compartilhados usam a identidade escolhida. A busca, detalhes em diálogo nativo, categorias e consulta ao PDF são funcionais. A vitrine sem configuração mostra os 48 itens oficiais apenas para consulta. Os itens oficiais não geram IDs de pedidos nem entram no rascunho do carrinho. Quando configurado, o catálogo usa exclusivamente os registros do Supabase e o botão de adicionar escreve no rascunho de encomenda existente, respeitando o limite de 999. Não há fallback do catálogo do banco para dados de referência em falhas ou quando vazio.

Foram removidos os componentes antigos de catálogo que ficaram sem consumidores. Não houve modificação de autenticação, envio de pedidos, migrações, preços no banco ou cobrança. O protótipo completo permanece na branch de origem como fonte primária; B/C e a barra não integram esta implementação.

## Validação

- TypeScript e build de produção passaram.
- Navegador, versão de produção local em 3011: home padrão A, seletor ausente, 48 produtos ao expandir, filtro de gelados e busca “pao de mel” retornando o bolo de R$ 98,00/kg.
- Detalhes abrem em diálogo, Escape fecha e devolve o foco ao botão de origem. Sem loja configurada, não há controles de adicionar à encomenda.
- Limpar busca repõe os 48 itens; navegação para `/carrinho` preserva o fluxo existente e mostra o estado vazio.
- A antiga URL `?variant=B` apresenta A em produção.
- Revisão responsiva em 390×844: sem rolagem horizontal, navegação e vitrine conferidas. Capturas em `previews/`.
- O teste público `tests/e2e/catalog.spec.ts` foi atualizado para o novo comportamento. Seus cenários foram conferidos manualmente no navegador; a suíte Playwright completa e os testes com persistência não foram executados, pois não há Supabase isolado configurado nesta sessão.

## Limites existentes

Configuração da loja, acesso dos clientes e PIX continuam dependendo das integrações já documentadas. O catálogo de referência não é importado automaticamente no banco. Unidades dos produtos reais seguem o modelo existente por unidade; os valores por kg do PDF são identificados na vitrine de consulta.

## Comments

2026-11-06: usuário validou a direção A. Implementação concluída localmente; nenhuma publicação realizada.

2026-11-06: comportamento da sacola revisto após o relato do usuário. A seleção local do cardápio agora pode ser adicionada e revista, com o envio ainda indisponível. A correção do diálogo em desenvolvimento e a regressão estão registradas em `02-detalhes-e-sacola.md`; esta nota substitui o bloqueio anterior de adicionar no modo de referência.
