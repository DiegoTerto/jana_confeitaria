# Configurar a loja para finalizar e enviar pedidos

Status: needs-info
Validation: aguardando o usuário definir a senha do banco e concluir a criação do projeto Supabase
Type: task

## Pedido

Ativar a loja real para que clientes consigam finalizar e enviar os pedidos, preservando a identidade visual escolhida e o fluxo de análise antes da cobrança.

## Estado encontrado

- Sem `.env.local` ou credenciais Supabase no projeto.
- Migrações de operação, catálogo, pedidos, análise e PIX já existem.
- Os 48 bolos oficiais estão disponíveis apenas para a seleção local.
- O acesso de clientes por WhatsApp foi adiado e a rota `/acesso` ainda é informativa. `requireCustomer` e `create_order` exigem telefone confirmado.
- PIX é posterior à análise; ativar cobrança não é necessário para receber uma solicitação.
- Integração Supabase encontrada, mas ainda não instalada/conectada. Solicitação de conexão apresentada ao usuário.

## Informação pendente

O login no painel Supabase foi concluído. O formulário de criação está preparado: organização DiegoTerto (Free), nome `jana-confeitaria`, região São Paulo, Data API ativa, exposição automática de tabelas desativada e RLS automático ativado. Falta o usuário definir a senha do banco e clicar em Create new project. A regra do navegador para criação de credenciais exige essa ação do usuário.

Não é necessário provedor de código de acesso: o usuário escolheu finalizar sem conta.

## Decisão do usuário

O usuário possui conta Supabase, sem projeto criado. Em 2026-11-06 definiu: “clientes nao precisa de conta, deixar o cliente informar o telefone no momento da compra”. Essa decisão substitui o acesso por código/conta para clientes; não é necessário Twilio ou login por e-mail. A administradora continua com autenticação protegida.

Pedidos de visitante serão criados pelo servidor e associados a uma identificação aleatória privada no navegador. O telefone é contato informado, sem alegação de verificação, e não permite consultar pedidos. A função pública de visitante não será executável por `anon` ou `authenticated`; somente pelo servidor com sua chave de serviço.

## Escopo inicial

- [ ] Conferir e conectar um projeto Supabase da loja.
- [ ] Aplicar as migrações necessárias, após inspecionar o projeto escolhido.
- [ ] Preparar/importar o catálogo oficial com os preços, unidades e fotografias corretos.
- [ ] Ativar um método de acesso real, escolhido pelo usuário.
- [ ] Configurar agenda e taxa de entrega.
- [ ] Conferir solicitação enviada e recebida pelo painel, sem cobrar.

Não criar sessão falsa, confirmar telefone manualmente como atalho, abrir acesso administrativo público ou registrar dados apenas na memória como se fossem pedidos enviados.

## Implementação preparada

- Finalização sem conta, com validação do telefone e campo de contato preservado no rascunho.
- Identificação privada de visitante em cookie HttpOnly; somente seu hash fica no banco. Consulta não aceita telefone ou ID como credencial.
- Migration de pedidos sem conta com função exclusiva do servidor, idempotência e políticas administrativas preservadas.
- Unidades e categorias do catálogo persistidas; unidade histórica dos itens permanece após alterar/excluir produto.
- Fonte canônica JSON com os 48 bolos, IDs estáveis e 39 fotos. Importador não sobrescreve produtos já importados.
- Conversão da seleção local para os produtos reais somente quando seus IDs estão presentes no catálogo.
- Onze testes passaram com as migrações reais em PostgreSQL em memória; validação do Supabase real ainda pendente.
- Projeto `jana-confeitaria` preparado no painel da organização do usuário, plano Free, região São Paulo. A criação aguarda que o usuário defina a senha do banco e clique em Create new project, conforme a regra de handoff para criação de credenciais do navegador.

## Progresso inicial (antes da decisão de compra sem conta)

Criado o comando `pnpm store:check`, de consulta sem mutações, em `scripts/check-store.mjs`. Ele não exibe valores de credenciais e verifica conexão, disponibilidade da operação e do catálogo e habilitação do provedor de telefone. No estado atual também informa que o fluxo público de acesso ainda precisa ser implementado.

Execução nesta sessão: conexão Supabase pendente; chave de serviço pendente; acesso dos clientes pendente. Nenhum serviço externo foi alterado, nenhuma conta foi criada e nenhum pedido ou cobrança foi gerado.

## Comments

2026-11-06: integração Supabase sugerida após descoberta na ferramenta de plugins; nenhuma conexão confirmada. Usuário consultado sobre conta/projeto Supabase e conta Twilio com WhatsApp. A implementação do método de autenticação aguarda essas respostas para não trocar o método planejado sem definição.

2026-11-06: usuário escolheu compra sem conta. Código e migrações preparados; 11 testes PostgreSQL em memória e build de produção passaram. Campos de finalização e ausência de login conferidos na interface local. Importação, envio real, painel e persistência no Supabase ainda não foram validados, pois o projeto não foi criado. Nenhum pedido real ou cobrança foi gerado. Continuar pela criação do projeto, credenciais locais, aplicação do schema, importação dos 48 bolos e provisionamento da administradora.
