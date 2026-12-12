# Integrações e limites desta entrega

> Histórico da versão anterior. O fluxo atual usa WhatsApp por link e Pix local, sem estas integrações. Consulte [README](../README.md) e [Pix simples](payments.md).

## WhatsApp adiado

Por solicitação da pessoa responsável pelo projeto, esta entrega não envia nem valida códigos de acesso pelo WhatsApp Business. Também não envia mensagens de negociação, aprovação, recusa ou cobrança.

O catálogo pode ser consultado sem login. Envio e consulta de pedidos exigem uma sessão Supabase válida. Sem a integração de acesso, novos clientes ainda não conseguem iniciar essa sessão pela interface pública. A interface informa essa pendência e preserva a montagem da encomenda. Não há um código universal, senha de cliente ou autenticação fictícia em produção.

Os testes provisionam identidades e sessões somente na instância Supabase isolada. Essas fixtures são infraestrutura de teste e não constituem uma alternativa de login para clientes.

## Supabase

Aplicar as migrações em ordem antes de utilizar o painel. Provisionar a conta administrativa no Supabase Auth e autorizar seu identificador na tabela administrativa conforme o README. Criar uma conta Auth, por si só, não concede acesso administrativo. A aplicação não oferece cadastro público de administradores.

A chave pública pode aparecer no navegador; a chave de serviço deve permanecer no servidor e na infraestrutura de testes. As políticas de acesso restringem pedidos ao proprietário e à administradora. Fotos do catálogo são públicas; sua escrita é restrita à administradora.

## Mercado Pago

A geração de cobrança parte do valor final de um pedido aprovado, usando a API atual de Orders do Checkout Pro. A order precisa excluir os meios de pagamento diferentes de PIX. O retorno do navegador não confirma um pagamento.

A API antiga de preferências não permite excluir dinheiro em conta. A API de Orders permite excluir `account_money` e, por isso, foi escolhida para respeitar o requisito de PIX exclusivo. Isso mantém o produto Checkout Pro e o redirecionamento para o link de pagamento, com uma API que suporta a restrição exigida.

A conta vendedora precisa ter PIX habilitado. Para ensaios reais da API de Orders, usar as contas e credenciais indicadas pelo Mercado Pago: a referência de consulta de Orders informa que tokens de teste não são suportados e orienta usar usuários de teste com suas credenciais de produção no sandbox. A suíte deste repositório simula a API externa e não exige um pagamento real.

Configurar o evento **Orders** em Webhooks no painel do Mercado Pago, apontando para a rota de notificação da aplicação. Usar a chave secreta de assinatura do webhook, além do access token do servidor. A notificação é autenticada antes da consulta da order na API. A order consultada precisa corresponder ao pedido, valor, moeda e meio PIX esperados antes da transição para pago.

As referências oficiais consultadas durante a implementação foram:

- [Autenticação Supabase no servidor](https://supabase.com/docs/guides/auth/server-side/creating-a-client)
- [Criar uma Order do Checkout Pro](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/create-order)
- [Excluir meios de pagamento, incluindo saldo](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/additional-settings/exclude-payment-methods)
- [Notificações de Orders e assinatura](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/notifications)
- [Consultar uma Order e credenciais de sandbox](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-pro/get-order/get)

## Validação com serviços

A jornada de teste segue a interface pública do catálogo e do painel, com persistência em Supabase isolado e simulação da API externa do Mercado Pago. Não usar uma base produtiva para executar as fixtures.

Nesta sessão não foram fornecidas credenciais de Supabase nem Mercado Pago, e Docker não está disponível. A compilação e os testes sem serviços podem ser executados aqui; os cenários que exigem Supabase ficam preparados para execução após a configuração. A existência dos testes não significa que a jornada com serviços já passou.
