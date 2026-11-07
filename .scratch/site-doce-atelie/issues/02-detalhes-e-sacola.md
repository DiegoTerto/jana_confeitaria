# Corrigir detalhes e seleção na sacola

Status: ready-for-human
Resolution: resolved
Validation: interface corrigida e conferida no navegador; envio de pedidos continua pendente da configuração da loja
Type: task

## Sintomas

Em `http://127.0.0.1:3000/#cardapio`, clicar em “Ver detalhes” ou “Conhecer” não mantém o diálogo aberto. Não há botão para adicionar à sacola quando o site usa o cardápio oficial sem loja conectada.

## Reprodução mínima

No navegador de desenvolvimento, clicar em “Ver detalhes de Frutas vermelhas” e contar `dialog[open]` e os botões “Adicionar à encomenda”.

Execução com CUA, repetida pelo botão “Conhecer Frutas vermelhas”: `{ detalhesAbertos: 0, botoesAdicionar: 0 }`; a asserção lança `REPRO VERMELHO: os detalhes não permanecem abertos e não há ação para adicionar à sacola.`

## Hipóteses, em ordem

1. A limpeza do efeito do diálogo dispara `close` no ciclo extra de desenvolvimento do React. Previsão: a sequência de montar/limpar/montar termina com um evento `close`, e retirar o acoplamento de `onClose` à seleção mantém o diálogo aberto.
2. O modo de referência esconde deliberadamente a ação de adicionar. Previsão: liberar uma seleção local separada do carrinho real permite adicionar e rever os bolos, sem enviar pedidos.
3. A aba está usando código antigo. Previsão: uma navegação completa elimina o problema sem mudanças de código.

## Escopo

Corrigir a abertura dos detalhes em desenvolvimento e produção e permitir montar e rever uma sacola local com os bolos oficiais. Não simular envio, cobrança ou autenticação e não misturar IDs oficiais locais com produtos reais do banco.

## Diagnóstico confirmado

Hipótese 1 confirmada por um probe temporário e específico: `setup → cleanup → setup → close event → cleanup`. O listener `onClose` apagava o produto selecionado quando recebia o evento enfileirado pelo `close()` da limpeza do efeito. Esse ciclo extra do React em desenvolvimento não tinha sido coberto pela revisão anterior, realizada na versão de produção. A correção usa fechamento explícito por botão, fundo ou Escape e deixa a limpeza do efeito apenas fechar o elemento nativo.

Hipótese 2 confirmada: `mode === "reference"` ocultava os botões de adicionar. Isso foi introduzido na adoção do visual. A seleção local agora usa `jana-selecao-cardapio-v1`, com IDs `official-...`; o rascunho de pedidos reais mantém sua chave e validação de UUID. A página da sacola usa o mesmo catálogo e a mesma origem da vitrine. O envio continua indisponível para essa seleção.

Hipótese 3 descartada: navegação completa continuou reproduzindo os sintomas antes da correção.

## Regressão

Testes escritos antes da correção em `tests/e2e/storefront-bag.spec.ts`. O teste público existente também foi atualizado para permitir a seleção local, mantendo o bloqueio de envio. O loop automatizado equivalente foi executado com CUA na aba real de desenvolvimento:

- Antes: `{ detalhesAbertos: 0, botoesAdicionar: 0 }`, asserção `REPRO VERMELHO`.
- Após corrigir apenas o ciclo do diálogo: `{ detalhesAbertos: 1, botoesAdicionar: 0 }`.
- Após liberar a seleção local: `{ detalhesAbertos: 1, adicionarDisponivel: 1 }`.
- Adicionar Frutas vermelhas: mensagem “1 na sua sacola”; navegação para `/carrinho` mostra o bolo e R$ 55,00.
- Alterar quantidade para 2 e recarregar: quantidade 2 e total R$ 110,00 preservados.
- Escape fecha, devolve o foco e a reabertura mantém 1 diálogo aberto.
- Adicionar diretamente Gelado de pão de mel pelo cartão, ajustar para 2 kg: total R$ 251,00, incluindo o bolo de R$ 55,00. Remover o gelado retorna o total a R$ 55,00.
- Não existem controles de enviar ou revisar solicitação no modo local.
- TypeScript e build de produção passaram. A suíte Playwright em seu runner não foi executada nesta sessão; os fluxos correspondentes foram exercitados pelo navegador CUA.

## Cleanup

Probe `[DEBUG-jana-modal]` removido. Nenhuma alteração de banco, autenticação ou pagamento. Documentação ajustada para a sacola local.
