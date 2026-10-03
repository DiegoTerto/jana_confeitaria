# Protótipo descartável: catálogo e pedido

Pergunta: qual direção visual torna mais clara a escolha dos produtos e o envio de uma solicitação sem pagamento imediato?

Três propostas na mesma página:

- `?variant=A`: vitrine artesanal, introdução da marca e produtos em grade.
- `?variant=B`: catálogo compacto em lista, categorias e resumo lateral.
- `?variant=C`: escolha, recebimento e revisão em etapas.

Abra `index.html` diretamente ou execute `python -m http.server 4173 --bind 127.0.0.1 --directory prototype/catalogo-pedido` na raiz. Acesse http://127.0.0.1:4173/?variant=A. Não requer instalação de dependências.

Use as setas da barra inferior ou do teclado para comparar. Quantidades são preservadas ao trocar a proposta. Busca, pedido, data e entrega são simulados; dados vivem em memória. O acesso a “Meus pedidos” está deliberadamente simulado para avaliar o desenho, sem autenticação ou integrações reais. A data usa o dia atual em America/Sao_Paulo e exige dois dias de calendário; segunda-feira fechada.

Ilustrações vetoriais e conteúdo são demonstrativos e substituíveis. A implementação final prevista em Next.js não foi iniciada: não há página ou convenção de rotas existente. Este diretório é um artefato isolado para comparação, fora de qualquer build de produção; a barra é exclusiva dele.

Veredito: aguardando avaliação da usuária; nenhuma proposta validada ou promovida. Fonte preservada na branch `codex/prototype-catalogo-pedido`. Não mesclar o protótipo na main; reimplementar a direção escolhida com os critérios da especificação.
