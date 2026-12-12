# Especificação: Pedidos da Jana Confeitaria Artesanal

> Escopo de produto substituído em 2026-10-18 pela [especificação de WhatsApp e Pix simples](../pedido-whatsapp-pix-simples/spec.md), confirmada pelo responsável e implementada. Este documento preserva o histórico da implementação anterior e sua validação.

**Status:** ready-for-human

**Resolution:** resolved

**Validation:** pending isolated Supabase configuration and Mercado Pago sandbox validation

## Escopo desta execução

Em 2026-10-02, o responsável solicitou a implementação, **sem implementar ainda a integração com WhatsApp**. Assim, envio e validação de códigos de acesso ficam adiados. Catálogo, configuração da operação, montagem e persistência de pedidos, análise administrativa e PIX fazem parte da entrega. As telas de envio e acompanhamento exigem sessão Supabase com telefone confirmado; não há atalho público de autenticação. Os testes provisionam sessões reais somente na instância isolada.

O responsável também informou não ter credenciais dos serviços neste ambiente e pediu que configuração e testes fossem preparados. A execução da jornada com Supabase e Mercado Pago permanece pendente até configurar esses serviços. A direção visual continua sujeita à avaliação; a implementação usa a identidade artesanal e o aviso de pagamento posterior do protótipo, sem alterar seus arquivos.

A integração PIX usa a API atual de Orders do Checkout Pro, que permite excluir dinheiro em conta; a API antiga de preferências não suporta essa exclusão. A decisão técnica preserva o requisito de PIX exclusivo. Referências e limites estão em `docs/integration-notes.md`.

## Problem Statement

Clientes que querem encomendar produtos da Jana Confeitaria Artesanal precisam conhecer o catálogo e informar o que desejam, mas o pedido depende de uma análise humana. A administradora precisa avaliar a possibilidade de atender cada solicitação, negociar alterações e definir o valor final antes de cobrar. Sem um fluxo centralizado, catálogo, detalhes do pedido, negociação e confirmação do PIX ficam espalhados entre conversas e ações manuais.

## Solution

Criar um site responsivo para a Jana Confeitaria Artesanal. Clientes consultam e buscam o catálogo, montam uma solicitação com vários produtos e quantidades, informam retirada ou entrega e uma data desejada, e acompanham seus pedidos após entrar com um código de uso único enviado pelo WhatsApp.

Cada nova solicitação fica em análise, sem iniciar cobrança. A administradora usa um painel protegido para configurar a agenda e a taxa de entrega, manter os produtos, analisar e editar pedidos, negociar diretamente pelo WhatsApp e aprovar ou recusar. Após a aprovação, a administradora gera pelo painel uma cobrança PIX do valor final usando o Mercado Pago. O cliente pode abrir o link na área “Meus pedidos” ou recebê-lo manualmente pelo WhatsApp. Uma notificação autenticada do Mercado Pago atualiza o pedido automaticamente quando o pagamento é confirmado.

## User Stories

1. Como cliente, quero consultar o catálogo da Jana para que eu possa conhecer os produtos disponíveis para encomenda.
2. Como cliente, quero ver nome, descrição, preço e foto disponível de cada produto para que eu possa escolher com informação suficiente.
3. Como cliente, quero usar o campo “Buscar no catálogo” para filtrar produtos pelo nome para que eu encontre rapidamente o que procuro.
4. Como cliente, quero usar o catálogo e o carrinho em uma tela de celular para que eu possa fazer uma solicitação pelo dispositivo que uso no dia a dia.
5. Como administradora, quero cadastrar produtos com nome, descrição, preço e foto opcional para que o catálogo reflita o que a confeitaria oferece.
6. Como administradora, quero alterar a descrição, a foto ou o preço de um produto depois do cadastro para que eu possa manter as informações atuais.
7. Como administradora, quero acessar um painel administrativo protegido para que somente pessoas autorizadas alterem produtos, configurações e pedidos.
8. Como administradora, quero configurar a taxa de entrega para que eu possa atualizar esse custo sem alterar os produtos.
9. Como administradora, quero começar com taxa de entrega de R$ 15,00 e aplicá-la somente à modalidade de entrega para que pedidos de retirada não recebam uma cobrança de entrega.
10. Como administradora, quero configurar cada dia da semana como aberto ou fechado e definir horários por dia para que a agenda corresponda à rotina da confeitaria.
11. Como administradora, quero começar com segunda-feira fechada e os demais dias disponíveis das 08:00 às 18:00 para que o calendário inicial represente o atendimento combinado.
12. Como administradora, quero exigir pelo menos dois dias de antecedência para que eu tenha tempo para preparar encomendas.
13. Como cliente, quero adicionar mais de um produto e escolher uma quantidade por produto para que uma solicitação possa incluir toda a minha encomenda.
14. Como cliente, quero entrar com um código de uso único enviado para meu WhatsApp para que eu acesse meus pedidos sem criar ou memorizar uma senha.
15. Como cliente, quero receber o código de acesso pelo número informado para que o site confirme o controle do número antes de mostrar meus pedidos.
16. Como cliente, quero escolher retirada ou entrega para que eu informe como pretendo receber a encomenda.
17. Como cliente, quero informar o endereço quando escolher entrega para que a administradora saiba para onde a encomenda deve ir.
18. Como cliente, quero solicitar entrega para qualquer endereço para que eu possa fazer o pedido sem uma validação automática de área ou cálculo por distância.
19. Como cliente, quero escolher apenas a data desejada, sem selecionar um horário para que eu possa indicar quando preciso da encomenda e combinar o horário depois.
20. Como cliente, quero escolher apenas datas abertas e com pelo menos dois dias de antecedência para que eu só envie solicitações compatíveis com a agenda configurada.
21. Como cliente, quero revisar itens, quantidades, modalidade, endereço e valores estimados antes de enviar para que eu confirme os dados da solicitação.
22. Como cliente, quero enviar uma solicitação sem pagar naquele momento para que a administradora possa avaliar e negociar antes de cobrar.
23. Como administradora, quero consultar solicitações em análise com seus detalhes para que eu decida quais consigo atender.
24. Como administradora, quero editar produtos, quantidades, modalidade, endereço e valor final durante a análise para que eu registre no pedido o acordo negociado diretamente com o cliente.
25. Como administradora, quero conversar manualmente com o cliente pelo WhatsApp para que eu possa esclarecer dúvidas e negociar antes de fechar o pedido.
26. Como administradora, quero aprovar um pedido após chegar a um acordo para que o cliente possa pagar o valor final confirmado.
27. Como administradora, quero recusar um pedido que não será fechado para que seu estado fique registrado no site depois que eu avisar o cliente diretamente.
28. Como cliente, quero consultar meus pedidos e o status atualizado depois de entrar com o código para que eu saiba se estão em análise, aguardando pagamento, pagos ou recusados.
29. Como administradora, quero gerar uma cobrança PIX do valor final de um pedido aprovado para que o pagamento corresponda ao que foi combinado.
30. Como cliente, quero abrir o link PIX do pedido na área “Meus pedidos” para que eu consiga pagar sem procurar uma conversa antiga.
31. Como administradora, quero copiar e enviar manualmente o link PIX pelo WhatsApp para que eu possa compartilhar a cobrança durante a conversa com o cliente.
32. Como cliente, quero que o pedido mude para pago após a confirmação do Mercado Pago para que o status do site reflita a transação real.
33. Como administradora, quero que o site rejeite notificações de pagamento não autenticadas e processe notificações repetidas sem duplicar efeitos para que um pedido não seja marcado como pago por uma chamada forjada ou duplicada.

## Implementation Decisions

- A aplicação será web e responsiva, construída com Next.js.
- Supabase será usado para persistência, autenticação administrativa, autenticação de clientes e armazenamento das fotos dos produtos.
- O painel administrativo exige autenticação e não oferece cadastro público de administradores.
- O acesso de clientes será sem senha, com código de uso único entregue pelo WhatsApp Business; o número de WhatsApp identifica o cliente na área “Meus pedidos”.
- A conta e o número de WhatsApp Business já existem. A integração deverá enviar códigos de acesso; negociação, avisos de aprovação/recusa e envio do link PIX ficam a cargo da administradora e não serão mensagens automáticas.
- Cada produto tem nome, descrição, preço administrado e uma foto opcional; preço não é definido pelo cliente no pedido.
- Uma solicitação contém vários produtos e quantidades. Ela registra modalidade de recebimento, endereço quando for entrega, data desejada e os valores estimados no momento do envio.
- A data é solicitada sem horário. Horários de atendimento configuráveis por dia indicam disponibilidade operacional, mas a administradora combina o horário com o cliente.
- Entrega aceita qualquer endereço e não usa cálculo de distância. A taxa padrão é R$ 15,00, configurável, e só se aplica à entrega.
- A agenda é configurável por dia da semana; inicialmente segunda-feira está fechada e os demais dias atendem das 08:00 às 18:00. A solicitação exige pelo menos dois dias de antecedência.
- O fluxo do pedido possui os estados “em análise”, “aguardando pagamento”, “pago” e “recusado”. O cliente não paga durante a solicitação.
- A administradora pode alterar itens, quantidades, modalidade, endereço e valor final ao analisar um pedido. O valor final aprovado é a fonte para a cobrança PIX.
- O painel gera um checkout do Mercado Pago restrito ao PIX e associa seu identificador e link ao pedido aprovado. A integração utiliza credenciais no servidor; o cliente vê o link pela área autenticada ou recebe-o manualmente da administradora.
- A confirmação depende de webhook do Mercado Pago com assinatura validada. O retorno do navegador não é prova de pagamento, e eventos repetidos precisam ser idempotentes.
- A identidade visual é Jana Confeitaria Artesanal, com cor primária `#B75234`. O logo e as fotos reais serão adicionados mais tarde; imagens e conteúdo demonstrativos precisam ser substituíveis e identificados como ilustrativos.
- A referência visual apresentada inclui catálogo para computador e celular e busca pelo texto “Buscar no catálogo”. Ela é uma proposta visual; a confirmação final da direção visual permanece em aberto.
- Não existe código de aplicação ou suíte de testes anterior neste repositório; não há ADRs existentes a preservar.

## Testing Decisions

- Usar um único seam de teste ponta a ponta pela interface do cliente e do painel administrativo, cobrindo a jornada principal até a confirmação do pagamento.
- Executar contra uma instância Supabase isolada. Simular as chamadas externas ao WhatsApp Business e ao Mercado Pago, incluindo a validação de um webhook assinado de pagamento.
- Um teste bom verifica o comportamento visível e os efeitos persistidos: agenda e catálogo configurados, solicitação criada, edição/aprovação, link criado e status atualizado após webhook válido.
- Verificar casos de recusa funcional: código de acesso inválido ou expirado, data fechada ou com antecedência insuficiente, entrega sem endereço, geração de cobrança para pedido não aprovado, webhook sem assinatura válida e evento repetido.
- Exercitar a busca e os caminhos de retirada e entrega, incluindo a taxa configurada, no navegador em largura móvel.
- Manter expectativas independentes da estrutura interna: observar o que clientes e administradora veem e as mudanças de estado duráveis, sem amarrar testes a componentes, chamadas internas ou detalhes de implementação.
- Não há prior art para testes neste código-base porque ainda não há aplicação nem testes existentes. Portanto, não existe padrão de teste legado a preservar.

## Out of Scope

- Pagamento imediato no envio da solicitação.
- Cartão, boleto ou qualquer forma de pagamento além do PIX.
- Notificações automáticas de negociação, aprovação, recusa ou envio de link pelo WhatsApp.
- Escolha automática de horário; a cliente informa apenas a data desejada e o horário é combinado manualmente.
- Cálculo de taxa de entrega por distância, CEP, bairro ou região; qualquer endereço é aceito com a taxa configurada.
- Estoque, disponibilidade por produto, limite de produção ou bloqueio automático de datas por capacidade.
- Variações de produto e campos de personalização do bolo; clientes escolhem somente produtos e quantidades.
- Cadastro com senha ou login por e-mail.
- Múltiplos perfis administrativos, permissões granulares ou cadastro aberto de administradores.
- Reembolsos, cancelamento automático de PIX, cupons, avaliações e programas de fidelidade.
- Conteúdo real de catálogo até que a administradora forneça as fotos e informações finais.

## Further Notes

- Os tickets de implementação aprovados estão numerados em dependência: configuração da operação; catálogo e busca; solicitação; análise administrativa; PIX e confirmação.
- A especificação e os tickets usam o vocabulário de `CONTEXT.md`: pedido, retirada, entrega, taxa de entrega e administradora.
- O detalhe de calendário para interpretar “dois dias” deve ser implementado de forma consistente no fuso de operação da confeitaria; a regra comercial permanece a antecedência mínima de dois dias já acordada.

## Answer

Escopo autorizado implementado na branch `codex/implementar-pedidos`: operação, catálogo, solicitação e acompanhamento, análise administrativa e PIX com confirmação autenticada. Os cinco tickets registram `Resolution: resolved`; a triagem permanece `ready-for-human` para a configuração dos serviços e avaliação visual. A integração de códigos de WhatsApp continua adiada conforme solicitado.

Verificação final em 2026-10-02: TypeScript e build de produção passaram. Suíte Playwright integrada com API externa simulada: 8 testes passaram e 11 foram explicitamente ignorados por ausência de Supabase isolado. As cinco migrações passaram em verificação de sintaxe PostgreSQL com schemas Auth/Storage substitutos, que não equivale a teste de integração Supabase. A jornada persistida e a API real de pagamentos não foram executadas.

Os seis achados da revisão foram corrigidos e confirmados pelos dois revisores. Configuração em `README.md` e `docs/payments.md`; registro em `docs/implementation-review.md`.
