import menu from "./official-menu.json";

// Cardápio oficial fornecido pela Jana. Fonte: Cardápio 2026 atualizado.pdf, páginas 5–17.
export const categories = ['Todos', 'Simples', 'Com cobertura', 'Fitness', 'Bolos e tortas por kg', 'Gelados'] as const;
export type Category = (typeof categories)[number];
export type OfficialCake = { id: string; product_id: string; name: string; price_cents: number; category: Category; description: string; image?: string; unit: 'un' | 'kg'; page: number };
export const officialMenu = menu as OfficialCake[];
