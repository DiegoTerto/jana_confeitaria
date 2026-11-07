# Configurar a loja para finalizar e enviar pedidos

Status: ready-for-agent
Resolution: resolved
Validation: conexão, catálogo, envio sem conta e recebimento no painel autenticado validados no Supabase real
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

## Configuração atual

O usuário criou o projeto `jana-confeitaria` (`ydcqdhpsxkxsdktddnud`), organização DiegoTerto (Free), região São Paulo. O banco estava vazio antes da aplicação única das sete migrações. A conexão local está em `.env.local`, ignorado pelo Git, com as chaves existentes do projeto. Nenhuma chave deve ser copiada para este ticket ou para os registros de validação.

Os 48 bolos oficiais foram importados, incluindo 14 preços por kg e 39 fotos. IDs, nomes, preços e unidades conferem com a fonte canônica. A taxa inicial é R$ 15,00; segunda-feira fechada e demais dias das 08:00 às 18:00. A conta criada pelo responsável foi habilitada em `admin_users`; o responsável entrou no site e o recebimento do pedido foi observado no painel autenticado.

Não é necessário provedor de código de acesso: o usuário escolheu finalizar sem conta.

## Decisão do usuário

O usuário possui conta Supabase, sem projeto criado. Em 2026-11-06 definiu: “clientes nao precisa de conta, deixar o cliente informar o telefone no momento da compra”. Essa decisão substitui o acesso por código/conta para clientes; não é necessário Twilio ou login por e-mail. A administradora continua com autenticação protegida.

Pedidos de visitante serão criados pelo servidor e associados a uma identificação aleatória privada no navegador. O telefone é contato informado, sem alegação de verificação, e não permite consultar pedidos. A função pública de visitante não será executável por `anon` ou `authenticated`; somente pelo servidor com sua chave de serviço.

## Escopo inicial

- [x] Conferir e conectar um projeto Supabase da loja.
- [x] Aplicar as migrações necessárias, após inspecionar o projeto escolhido.
- [x] Preparar/importar o catálogo oficial com os preços, unidades e fotografias corretos.
- [x] Ativar um método de acesso real, escolhido pelo usuário.
- [x] Configurar agenda e taxa de entrega.
- [x] Conferir solicitação enviada e recebida pelo painel, sem cobrar.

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

2026-11-06: projeto criado pelo usuário. Aplicação das sete migrações confirmada no SQL Editor: sete tabelas públicas, sete dias de agenda e função de envio sem conta presente. Importação real concluída: 48 produtos, 14 por kg, 39 fotos; conferência de IDs, nomes, preços e unidades passou. `store:check` passou com a conexão real. Teste pela interface criou uma solicitação temporária, claramente identificada como teste, de um Chocolate com entrega: R$ 44,00 + R$ 15,00 = R$ 59,00. Persistência, status `analysis`, telefone normalizado, identificação privada e ausência de cobrança confirmados. A consulta anônima não revelou o pedido e uma foto pública respondeu com sucesso. O usuário criou a conta do painel e a associação administrativa foi provisionada; login no painel em conferência. Credenciais não constam nos registros.

2026-11-06: o responsável entrou no site com a conta criada. O detalhe da solicitação foi observado no painel autenticado, com telefone, endereço de teste, data, item e estimativa corretos. O catálogo também foi observado no painel. Após a validação, somente o registro temporário criado pelo agente foi removido, mediante conferência de ID, marcador de teste, status e ausência de cobrança; a lista de pedidos ficou vazia. Build de produção e TypeScript passaram com `.env.local` conectado. Nenhum pagamento ou mensagem foi enviado.

## Answer

Conexão real e importação concluídas na aplicação local. As chaves existentes ficam exclusivamente no arquivo privado ignorado pelo Git. Clientes podem enviar solicitações sem conta e o responsável pode recebê-las no painel protegido. A seleção local existente foi reconhecida como produto real após a importação.

Evidências: [solicitação enviada](../previews/solicitacao-enviada.jpg), [recebimento no painel](../previews/pedido-recebido-painel.jpg) e [catálogo importado](../previews/catalogo-importado-painel.jpg). As imagens do pedido documentam o registro temporário removido após a validação.

Cobrança PIX/Mercado Pago e publicação em endereço público permanecem fora desta ativação. A aplicação conectada está disponível em `http://127.0.0.1:3000`; uma publicação deverá receber as variáveis privadas pelo ambiente do provedor, sem versionar `.env.local`.
