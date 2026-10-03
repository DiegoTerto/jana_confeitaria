# Comparação visual do catálogo e pedido

Status: ready-for-human

Tipo: prototype

## Pergunta

Qual direção visual deve orientar o catálogo e a solicitação de encomenda?

## Fonte primária

Branch descartável: `codex/prototype-catalogo-pedido`.

Artefato: `prototype/catalogo-pedido/index.html`, com A (vitrine artesanal), B (catálogo direto) e C (pedido guiado), selecionáveis por `?variant=` e barra inferior.

Referências de implementação: tickets 02 (catálogo e busca) e 03 (solicitação).

## Veredito

Pendente de avaliação visual. Nenhuma decisão foi validada nem incorporada ao código de produção. O protótipo simula busca, quantidades, retirada/entrega, revisão e envio em análise, com dados ilustrativos em memória. Não verifica segurança, autenticação, persistência ou pagamento.

## Verificação manual

JavaScript validado sintaticamente. No navegador: preservação de quantidade ao trocar A/B/C; recebimento, revisão e envio em C; produto de R$ 95 + entrega de R$ 15 = R$ 110; pedido resultante em análise sem cobrança. As três propostas foram inspecionadas em largura móvel. Conteúdo ilustrativo e sem serviços externos.
