# Jana Confeitaria Artesanal

Site de solicitações de encomendas para a Jana Confeitaria Artesanal.

## Implementação

Aplicação Next.js com catálogo responsivo, painel administrativo, solicitação e acompanhamento de pedidos e cobrança PIX pelo Mercado Pago. Persistência, autenticação administrativa e fotos usam Supabase.

Por decisão do responsável em 2026-11-06, clientes finalizam **sem criar conta**, informando um telefone de contato. O telefone não é validado por código e não serve para consultar pedidos de outra pessoa. O servidor salva a solicitação e usa uma identificação privada no navegador para o acompanhamento por até 30 dias. O painel da administradora continua protegido por login. WhatsApp/Twilio e provedor de e-mail não são necessários para receber os pedidos.

## Executar

Requer Node.js 22.18 ou superior e pnpm (o ambiente desta sessão usa Node.js 24).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abrir `http://127.0.0.1:3000`. Sem Supabase configurado, a home exibe os 48 sabores do cardápio oficial e permite montar uma sacola local, preservada nesta aba do navegador. É possível consultar os detalhes, adicionar bolos, ajustar quantidades e rever a estimativa; o envio de pedidos permanece indisponível. Essa seleção usa uma chave de armazenamento separada do carrinho real. Com a loja conectada, a vitrine e a encomenda usam exclusivamente os produtos cadastrados no Supabase, incluindo seus preços e fotos atuais.

Copiar `.env.example` para `.env.local` e preencher os valores localmente. Nunca publicar as chaves de serviço ou de pagamento.

## Configurar o Supabase

1. Criar um projeto Supabase e preencher URL, chave pública (publishable) e chave secreta do servidor no arquivo de ambiente. Os nomes locais continuam `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY`; aceitam as chaves atuais do Supabase.
2. Aplicar os arquivos de `supabase/migrations/` em ordem pelo SQL Editor ou pelo fluxo de migrações do Supabase. As migrações incluem tabelas, políticas de acesso e o bucket das fotos.
3. Criar a conta da administradora em **Authentication → Users** no dashboard do Supabase, com e-mail confirmado e senha. A aplicação não oferece cadastro público administrativo.
4. Autorizar o UID dessa conta pelo SQL Editor:

```sql
insert into public.admin_users (user_id) values ('UID-DA-ADMINISTRADORA');
```

5. Acessar `/admin/login`. Configurar agenda e taxa e cadastrar os produtos.

Para um projeto **novo e vazio**, `pnpm store:schema` prepara todas as migrações em `.scratch/configurar-loja/schema-completo.sql` para execução única no SQL Editor. Em um projeto existente, inspecione as migrações aplicadas e execute apenas as pendentes. Não repetir o arquivo completo em um banco já configurado.

Após preencher `.env.local` e aplicar as migrações, `pnpm store:import` mostra a prévia do catálogo; `pnpm store:import --apply` cadastra os 48 bolos oficiais e suas fotos, com preço por unidade ou kg. Produtos com os IDs oficiais já existentes não são sobrescritos. Não importa produtos ilustrativos. `pnpm store:check` confere a prontidão sem criar pedidos nem exibir chaves.

A seleção feita antes da configuração é transferida ao carrinho real somente quando os IDs correspondentes do catálogo oficial estão cadastrados. Itens não importados permanecem preservados na seleção local.

O valor inicial da entrega é R$ 15,00. Segunda-feira começa fechada; os demais dias abrem das 08:00 às 18:00. O cliente informa apenas a data, com antecedência de dois dias de calendário no fuso de São Paulo.

Ativação local concluída em 2026-11-06: banco da loja conectado, sete migrações aplicadas, 48 bolos oficiais importados (14 por kg e 39 fotos) e acesso administrativo provisionado para a conta criada pelo responsável. Envio sem conta e recebimento no painel foram validados no serviço real, sem cobrança. O pedido temporário foi removido após a conferência. As credenciais permanecem no arquivo privado `.env.local`, ignorado pelo Git; não repetir a aplicação completa do schema neste banco. PIX e publicação pública ainda precisam de configuração. Ver [registro e evidências da ativação](.scratch/configurar-loja/issues/01-ativar-envio.md).

## PIX

Preencher as variáveis Mercado Pago do modelo de ambiente e configurar o webhook em uma URL HTTPS pública. A integração usa Checkout Pro pela API de Orders para excluir os meios diferentes de PIX, incluindo saldo de conta. O link só é gerado para um pedido aprovado e usa seu valor final.

Consultar [a configuração de PIX](docs/payments.md) para as variáveis, a rota `/api/mercado-pago/webhook` e o evento Orders, e [as notas de integração](docs/integration-notes.md) para as referências oficiais. O retorno do checkout não confirma pagamento. A confirmação usa webhook autenticado e consulta à API do Mercado Pago.

## Verificação

```sh
pnpm typecheck
pnpm test:unit
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Os testes unitários usam PostgreSQL em memória (PGlite), com as migrações reais e somente os esquemas de identidade/armazenamento do Supabase representados por fixtures. Conferem transação, idempotência, permissões, privacidade, dados inválidos e unidades históricas, sem contas externas ou cobranças. Isso não substitui a validação do serviço real.

A suíte E2E usa a interface do cliente e do painel. Os cenários com persistência exigem um projeto Supabase **isolado**, com migrações aplicadas e `E2E_SUPABASE_ISOLATED=true`. As fixtures criam contas exclusivamente nesse projeto; nunca usar uma base produtiva. Sem essas variáveis, os cenários dependentes de Supabase são explicitamente ignorados.

Os cenários de pagamento simulam a API externa do Mercado Pago. Fixtures de identidades autenticadas legadas são mantidas para os cenários já existentes; clientes novos não precisam dessas contas para enviar pedidos.

Para executar a jornada PIX com a instância isolada, definir também `E2E_MP_MOCK=true` no ambiente de testes. A suíte inicia e encerra o simulador local; as credenciais simuladas de pagamento são fornecidas pelo Playwright. Essa jornada não gera cobranças reais. Os testes públicos do webhook continuam executáveis sem Supabase.

## Fluxo do pedido

1. O cliente consulta o catálogo, busca produtos e monta sua encomenda.
2. Informa um telefone com DDD, escolhe retirada ou entrega e uma data desejada com dois dias de antecedência.
3. A administradora analisa a solicitação, negocia os detalhes e define o valor final.
4. Após aprovar, gera um link PIX do Mercado Pago.
5. O cliente acompanha os pedidos pelo mesmo navegador; o pagamento é confirmado pelo Mercado Pago. Conhecer um telefone ou o número de um pedido não concede acesso ao histórico. Ao limpar os dados do navegador ou usar outro dispositivo, o acompanhamento deve ser combinado diretamente com a Jana.

## Tecnologias escolhidas

- Next.js
- Supabase
- Mercado Pago Checkout Pro
- Identificação privada no navegador para pedidos sem conta

## Documentação

- [Contexto do produto](PRODUCT.md)
- [Glossário do domínio](CONTEXT.md)
- [Especificação](.scratch/pedidos-confeitaria/spec.md)
- [Tickets de implementação](.scratch/pedidos-confeitaria/issues/)
- [Orientações para agentes](AGENTS.md)
- [Revisão e verificação desta implementação](docs/implementation-review.md)

Os tickets são arquivos Markdown locais, com dependências, critérios de aceitação e registros de implementação e validação.

## Identidade visual

Marca: Jana Confeitaria Artesanal. Cor primária: `#B75234`. A direção **Doce ateliê**, escolhida pelo usuário em 2026-11-06, combina creme, terracota, títulos serifados e fotografia de bolo em arco. A home padrão não depende de parâmetros ou do modo de desenvolvimento.

As fotografias reais vêm do cardápio 2026 fornecido pela Jana e ficam em `public/images/bolos/`; o documento original fica em `public/cardapio-2026.pdf`. O lettering “Jana” e o ícone de bolo compõem a assinatura tipográfica do site; não representam um logotipo oficial recebido.

As três propostas descartáveis estão preservadas na branch `codex/prototipo-confeitaria-2026`, commit `877de87`. A implementação mantém somente a direção escolhida. Ver [decisão e escopo](.scratch/site-doce-atelie/issues/01-adotar-versao-a.md).
