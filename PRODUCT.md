# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegated and confirmed: Next.js for the web app, Supabase for database, authentication and storage, Mercado Pago Checkout Pro for PIX payments, and WhatsApp Business API for one-time access codes.

## Users

- **Clients:** people ordering made-to-order confectionery, usually on a phone. They need to browse products, request an order for a desired date, and later access payment safely without a password.
- **Administrator:** the confectioner managing the catalogue, schedule, delivery fee, order review, negotiation, final price and PIX generation.

## Product Purpose

Jana Confeitaria Artesanal lets clients request made-to-order cakes and lets the administrator assess, adjust and approve each request before collecting payment by PIX.

## Positioning

It combines a self-service catalogue with a human approval step: pricing, delivery and fulfilment are confirmed by the confectioner before a payment link exists.

## Operating Context

Orders can be collected or delivered. The administrator uses WhatsApp for negotiation and customer communication; the website is the source of truth for the request, final value and payment state.

## Capabilities and Constraints

- Products have a name, description, photo and administrator-managed price.
- A request can include several products and quantities.
- Clients select a desired date only; the administrator coordinates the time.
- Orders require at least two days' notice.
- Default service hours are 08:00–18:00 and are configurable by day; Monday starts unavailable.
- Delivery is available to any address, with an administrator-configurable fee initially set to R$15.
- The administrator may change any requested items, delivery details and final value while reviewing the order.
- Clients sign in using a one-time WhatsApp code rather than a password.
- After approval, Mercado Pago provides a PIX checkout link; validated webhooks update the payment status automatically.
- Rejections and negotiation messages are handled manually through WhatsApp.

## Brand Commitments

- Brand name: Jana Confeitaria Artesanal.
- Primary color: #B75234.
- Visual direction “Doce ateliê” (prototype A) was approved on 2026-11-06: cream, terracotta, serif headlines and real cake photography, with a clean layout.
- Use the supplied 2026 menu photography. The current typographic signature and cake icon are site artwork, not a supplied official logo. Do not fabricate claims about the products.

## Evidence on Hand

The official 2026 menu PDF and its product photography were supplied by the user. The PDF is preserved at `public/cardapio-2026.pdf`; extracted WebP photographs are at `public/images/bolos/`. An official logo has not been supplied.

When Supabase is not configured, the homepage presents the supplied menu and allows a local bag that is preserved in this browser tab. Reference items can be added, reviewed and removed but cannot be submitted as real orders. The reference bag uses separate browser storage from live orders. When configured, managed products, prices and photographs remain authoritative for orders; an empty or failed live catalogue is not replaced with the reference menu.

## Product Principles

1. Make ordering a made-to-order product feel clear, not instant or impersonal.
2. Keep the customer journey short on mobile and preserve a human conversation where judgment is needed.
3. Make every stage of a request and payment unambiguous.
4. Give the administrator control without requiring technical operations.

## Accessibility & Inclusion

The mobile-first web experience must offer readable text, clear form errors, keyboard access and sufficient color contrast.
