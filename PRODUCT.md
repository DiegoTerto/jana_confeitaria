# Product

## Platform

Web responsiva, com foco no celular.

## Stack

Next.js e React, página estática. Cardápio em `src/lib/menu.ts`, fotos em `public/cardapio/`. Sem banco de dados, login ou integrações.

## Users

- **Cliente:** conhece os produtos, vê os preços e chama a Jana no WhatsApp para encomendar.
- **Confeiteira:** recebe e organiza as encomendas pelo WhatsApp.
- **Desenvolvedor:** mantém cardápio, preços, fotos e contatos no código.

## Product Purpose

Apresentar os produtos da Jana de forma profissional e levar o cliente à conversa no WhatsApp.

## Capabilities and Constraints

- Cardápio por seções (mini chocotones, chocotones grandes, sobremesas, bolos e presentes), com foto, descrição, peso/quantidade e preços (unitário e a partir de 10, quando houver).
- Link "Encomendar" por produto abre o WhatsApp com o nome do produto preenchido.
- Informações de Natal: encomendas até 18/12, sinal de 50% (Pix ou cartão), retirada em 24/12 até 12h, entrega via Uber/motoboy sob consulta.
- Sem carrinho, pedido, pagamento, login ou painel.

## Brand Commitments

Jana · Bolos caseiros & confeitaria. Paleta de Natal: creme, vinho `#7E1C22`, dourado `#B48A3F`, verde-pinho `#1C3127`. Tipografia Fraunces (títulos) e Manrope (texto). Só fotos e textos reais do cardápio; nada inventado.

## Accessibility & Inclusion

Layout responsivo, textos alternativos nas fotos, navegação por teclado com foco visível, link para pular ao cardápio e respeito a `prefers-reduced-motion`.
