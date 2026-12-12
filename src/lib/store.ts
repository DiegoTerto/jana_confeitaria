// Dados da loja e utilitários compartilhados pelos cardápios.
// Preços sempre em centavos.

export type Price = { label: string; cents: number };

export type MenuItem = {
  id: string;
  name: string;
  description?: string;
  photo: string;
  prices: Price[];
  /** Peso, rendimento ou quantidade informada no cardápio. */
  detail?: string;
  isNew?: boolean;
  /** Opções listadas no cardápio (ex.: sabores do kit). */
  options?: string[];
  /** Rótulo das opções para leitores de tela. */
  optionsLabel?: string;
};

export type MenuSection = {
  id: string;
  title: string;
  /** Rótulo curto para a navegação. */
  nav: string;
  kicker: string;
  intro: string;
  layout: "grid" | "feature" | "compact";
  items: MenuItem[];
};

export const unit = (cents: number): Price => ({ label: "unidade", cents });
export const bulk = (cents: number, label = "a partir de 10"): Price => ({
  label,
  cents,
});
export const single = (cents: number): Price => ({ label: "", cents });

export const store = {
  name: "Jana",
  tagline: "Bolos caseiros & confeitaria",
  whatsapp: "5544999302941",
  whatsappDisplay: "(44) 99930-2941",
  instagram: "bolos_caseiros_da_jana",
  orderDeadline: "18 de dezembro",
  pickup: {
    date: "24 de dezembro, até 12h",
    address: "Rua Honorato Vichi, 174",
  },
  delivery: "Entregamos via Uber ou motoboy (valor sob consulta)",
  payment: [
    "Sinal de 50% para confirmar a encomenda",
    "Pix ou cartão de crédito (com juros da maquininha)",
  ],
};

export function whatsappLink(message: string) {
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function money(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
