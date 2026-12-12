---
status: accepted
---

# Site de apresentação do cardápio, sem fluxo de pedido

Em 2026-12-12 o responsável decidiu descartar todo o fluxo de pedido construído até aqui (carrinho, solicitação, gerador Pix, login e painel) e transformar o site em uma vitrine do cardápio. O primeiro conteúdo é o **Cardápio de Natal 2026**, transcrito do PDF da confeiteira, com fotos recortadas do próprio material.

O site é estático: os produtos ficam em `src/lib/menu.ts` e as fotos em `public/cardapio/`. Cada produto tem um link para o WhatsApp com uma mensagem já preenchida com o nome dele. A conversa continua sendo onde o pedido acontece: o site não registra, calcula nem cobra nada.

Isto substitui a ADR 0001. O código de pedidos, Pix, Supabase e os testes correspondentes foram removidos.
