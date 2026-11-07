# Jana Confeitaria Artesanal

Site de solicitações de encomendas para a Jana Confeitaria Artesanal.

## Implementação

Aplicação Next.js com catálogo responsivo, painel administrativo, solicitação e acompanhamento de pedidos e cobrança PIX pelo Mercado Pago. Persistência, autenticação administrativa e fotos usam Supabase.

A integração de acesso por WhatsApp está adiada por solicitação do responsável. O catálogo funciona publicamente; o envio e a consulta de pedidos exigem uma sessão com telefone confirmado. Até implementar o código de acesso, novos clientes não conseguem iniciar essa sessão pela interface. Não há login alternativo público nem código fictício de produção.

## Executar

Requer Node.js 20.9 ou superior e pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abrir `http://127.0.0.1:3000`. Sem Supabase configurado, a home exibe os 48 sabores do cardápio oficial e permite montar uma sacola local, preservada nesta aba do navegador. É possível consultar os detalhes, adicionar bolos, ajustar quantidades e rever a estimativa; o envio de pedidos permanece indisponível. Essa seleção usa uma chave de armazenamento separada do carrinho real. Com a loja conectada, a vitrine e a encomenda usam exclusivamente os produtos cadastrados no Supabase, incluindo seus preços e fotos atuais.

Copiar `.env.example` para `.env.local` e preencher os valores localmente. Nunca publicar as chaves de serviço ou de pagamento.

## Configurar o Supabase

1. Criar um projeto Supabase e preencher URL, chave pública e chave de serviço no arquivo de ambiente.
2. Aplicar os arquivos de `supabase/migrations/` em ordem pelo SQL Editor ou pelo fluxo de migrações do Supabase. As migrações incluem tabelas, políticas de acesso e o bucket das fotos.
3. Criar a conta da administradora em **Authentication → Users** no dashboard do Supabase, com e-mail confirmado e senha. A aplicação não oferece cadastro público administrativo.
4. Autorizar o UID dessa conta pelo SQL Editor:

```sql
insert into public.admin_users (user_id) values ('UID-DA-ADMINISTRADORA');
```

5. Acessar `/admin/login`. Configurar agenda e taxa e cadastrar os produtos.

O valor inicial da entrega é R$ 15,00. Segunda-feira começa fechada; os demais dias abrem das 08:00 às 18:00. O cliente informa apenas a data, com antecedência de dois dias de calendário no fuso de São Paulo.

## PIX

Preencher as variáveis Mercado Pago do modelo de ambiente e configurar o webhook em uma URL HTTPS pública. A integração usa Checkout Pro pela API de Orders para excluir os meios diferentes de PIX, incluindo saldo de conta. O link só é gerado para um pedido aprovado e usa seu valor final.

Consultar [a configuração de PIX](docs/payments.md) para as variáveis, a rota `/api/mercado-pago/webhook` e o evento Orders, e [as notas de integração](docs/integration-notes.md) para as referências oficiais. O retorno do checkout não confirma pagamento. A confirmação usa webhook autenticado e consulta à API do Mercado Pago.

## Verificação

```sh
pnpm typecheck
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

A suíte E2E usa a interface do cliente e do painel. Os cenários com persistência exigem um projeto Supabase **isolado**, com migrações aplicadas e `E2E_SUPABASE_ISOLATED=true`. As fixtures criam contas exclusivamente nesse projeto; nunca usar uma base produtiva. Sem essas variáveis, os cenários dependentes de Supabase são explicitamente ignorados.

Os cenários de pagamento simulam a API externa do Mercado Pago. Os dados de cliente e as sessões são provisionados pelas fixtures, sem implementar o WhatsApp nem abrir um atalho de acesso em produção. A confirmação por código inválido ou expirado será coberta quando essa integração for implementada.

Para executar a jornada PIX com a instância isolada, definir também `E2E_MP_MOCK=true` no ambiente de testes. A suíte inicia e encerra o simulador local; as credenciais simuladas de pagamento são fornecidas pelo Playwright. Essa jornada não gera cobranças reais. Os testes públicos do webhook continuam executáveis sem Supabase.

## Fluxo do pedido

1. O cliente consulta o catálogo, busca produtos e monta sua encomenda.
2. Escolhe retirada ou entrega e informa uma data desejada com dois dias de antecedência.
3. A administradora analisa a solicitação, negocia os detalhes e define o valor final.
4. Após aprovar, gera um link PIX do Mercado Pago.
5. O cliente com sessão autenticada acompanha seus pedidos; o pagamento é confirmado pelo Mercado Pago. O início dessa sessão por código de WhatsApp será implementado posteriormente.

## Tecnologias escolhidas

- Next.js
- Supabase
- Mercado Pago Checkout Pro
- WhatsApp Business API (integração adiada)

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
