# Jana · Bolos caseiros & confeitaria

Site de apresentação dos cardápios da Jana. A página inicial (`/`) é o **Cardápio de Natal 2026**, foco da temporada. O cardápio do ano todo (bolos e doces para festa) fica em `/bolos-e-doces`. As encomendas acontecem pelo WhatsApp: cada produto tem um link que abre a conversa com o nome dele já preenchido.

## Executar

Use Node.js 22.18 ou superior e pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abra `http://127.0.0.1:3000`. Para produção: `pnpm build` e `pnpm start`.

## Editar os cardápios

- **`src/lib/store.ts`**: WhatsApp, Instagram, prazos e retirada do Natal.
- **`src/lib/menu.ts`**: cardápio de Natal (fotos em `public/cardapio/`, recortadas do PDF "Cardápio Natalino 2026").
- **`src/lib/bolos-e-doces.ts`**: bolos (simples, com cobertura, gelados, por kg) e doces para festa (fotos em `public/bolos-e-doces/`, extraídas dos PDFs "Cardápio 2026 atualizado" e "Cardápio de Doces 2026").

Nos dois cardápios, cada seção tem uma lista de produtos. Cada produto tem `name`, `description`, `photo`, `prices` (em centavos) e, se quiser, `detail` (peso ou quantidade), `isNew` (selo "Novidade") e `options` (sabores).

## Verificação

```sh
pnpm typecheck
pnpm build
pnpm test   # Playwright: seções, fotos, links do WhatsApp, rotas antigas em 404, sem rolagem lateral no celular
```
