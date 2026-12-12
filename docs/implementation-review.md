# Revisão da implementação de pedidos

> Registro histórico da versão anterior. Não descreve a simplificação de WhatsApp e Pix local aprovada em 2026-10-18.

Base: `bf887676a1c17ea401ee5583ec27969e8c1ef060`. Revisão inicial do commit integrado `4820069`, usando `git diff bf887676...HEAD`. Os números de linha abaixo correspondem a esse commit, antes da formatação final.

Escopo: especificação e tickets de `.scratch/pedidos-confeitaria/`, com WhatsApp adiado pelo responsável e configuração/testes preparados sem credenciais dos serviços. Dois revisores independentes examinaram Standards e Spec. Nenhum serviço real foi acessado na revisão.

## Standards

Uma inconsistência documentada e três heurísticas de manutenção:

- **Convenção do tracker:** os cinco tickets usam `**Status:** resolved`, enquanto `AGENTS.md` e `docs/agents/triage-labels.md` definem cinco rótulos canônicos. `resolved` aparece no tracker para wayfinding. Separar triagem de conclusão e documentar a resolução dos tickets de implementação.
- **Duplicated Code, julgamento:** `20261003030000_orders.sql:57` e `20261003040000_review.sql:22` repetem validação de itens, duplicatas, quantidades, bloqueio ordenado dos produtos e criação dos snapshots. Hunk representativo: `for v_item in select item from jsonb_array_elements(p_items) item order by (item->>'product_id')::uuid loop`. Extrair a parte compartilhada para função interna com permissões explícitas, preservando as diferenças transacionais.
- **Duplicated Code, julgamento:** `src/app/admin/configuracoes/page.tsx:8` e `src/lib/store-operation.ts:8` repetem consultas à configuração e a condição `settingsError || hoursError || !settings || hours?.length !== 7`. Reutilizar o carregador da operação.
- **Duplicated Code / Shotgun Surgery, julgamento:** configurações, produtos e pedidos repetem `<nav aria-label="Painel">…</nav>`. Extrair a navegação administrativa.

Nenhum check de tooling foi repetido pelo revisor. WhatsApp adiado e cenários Supabase ignorados são limites acordados.

## Spec

Duas lacunas de preparação de testes, sem bug funcional confirmado ou scope creep:

- **P2, antecedência mínima:** a especificação pede “data fechada ou com antecedência insuficiente”. `tests/e2e/customer-orders.spec.ts` seleciona a primeira opção disponível e cobre fechamento administrativo, mas não verifica a fronteira de dois dias de forma independente nem tenta enviar uma data insuficiente. Preparar esse cenário e conferir ausência de pedido persistido.
- **P2, taxa configurada:** a especificação pede “os caminhos de retirada e entrega, incluindo a taxa configurada, no navegador em largura móvel”. `admin-operation.spec.ts` restaura R$ 15,00 antes dos pedidos; `customer-orders.spec.ts` só confere esse valor inicial. Preparar entrega móvel com taxa alterada e retirada com taxa zero.

O revisor conferiu os contratos de Orders/Webhook nas referências oficiais e não identificou incompatibilidade concreta. Autenticação, estados e cobrança aparentam corresponder ao escopo autorizado. A execução com Supabase e Mercado Pago continua pendente de configuração.

## Correções e validação

Os seis achados foram corrigidos por um único implementador no commit `a6b8621`, integrado por `00a8c96`. A verificação direcionada dos dois revisores confirmou o encerramento de todos os achados, sem identificar regressão concreta nas correções.

- Tracker: triagem canônica `ready-for-human`, conclusão separada em `Resolution: resolved` e validação pendente explícita. A convenção de fechamento foi documentada.
- SQL: helper interno `snapshot_order_items`, com execução revogada para papéis externos, compartilhado pelas RPCs autorizadas de criação e revisão. Os bloqueios ordenados e snapshots foram preservados.
- Operação e navegação: carregador `loadOperation(db)` e componente `AdminNavigation` reutilizados.
- Testes: cenário de data insuficiente e cenário móvel com taxa alterada, incluindo retirada e entrega persistidas. A taxa original é restaurada ao final. A jornada PIX recebeu tempo suficiente para executar contra serviços.
- Fonte: código e configurações formatados consistentemente; o protótipo original não foi alterado pela implementação.

Verificação final na branch integrada em 2026-10-02:

- `pnpm typecheck`: passou.
- `pnpm build`: passou.
- `pnpm test:e2e`, com aplicação em 3210 e simulador local em 3211: 8 passaram, 11 ignorados, 19 cenários no total. Não havia credenciais Supabase; o simulador iniciou e encerrou automaticamente. Nenhuma cobrança real foi gerada.
- Cinco migrações: compilação de sintaxe PostgreSQL passou usando PGlite e schemas substitutos de Auth/Storage. Isso não valida RPC/RLS/Auth/Storage com Supabase real.

Ainda precisam ser executados os cenários com Supabase isolado e a validação real da API Mercado Pago após configurar os serviços. Os testes de código de WhatsApp serão implementados com a integração adiada.

Standards: 4 achados encerrados, 0 pendentes; principal ponto original: duplicação transacional, corrigida. Spec: 2 achados P2 encerrados, 0 pendentes; principal lacuna original: teste de antecedência mínima, preparado. A execução com serviços permanece pendente de configuração.
