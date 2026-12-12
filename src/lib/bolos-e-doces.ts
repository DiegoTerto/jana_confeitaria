// Cardápio do ano (2026), transcrito dos PDFs "Cardápio 2026 atualizado" (bolos)
// e "Cardápio de Doces 2026" (doces para festas). Preços em centavos.
// Fotos extraídas dos próprios PDFs, em /public/bolos-e-doces.

import { single, type MenuSection, type Price } from "./store";

const photo = (name: string) => `/bolos-e-doces/${name}.webp`;
const kg = (cents: number): Price => ({ label: "kg", cents });

export const cakes: MenuSection[] = [
  {
    id: "bolos-simples",
    nav: "Simples",
    title: "Bolos simples",
    kicker: "Para o café · pedido com 1 dia",
    intro:
      "O bolo caseiro de todo dia, sem cobertura. Encomende com pelo menos um dia de antecedência.",
    layout: "compact",
    items: [
      { id: "simples-limao", name: "Limão siciliano", photo: photo("simples-limao"), prices: [single(4400)] },
      { id: "simples-chocolate", name: "Chocolate", photo: photo("simples-chocolate"), prices: [single(4400)] },
      { id: "simples-fuba", name: "Fubá", photo: photo("simples-fuba"), prices: [single(4400)] },
      { id: "simples-laranja", name: "Laranja", photo: photo("simples-laranja"), prices: [single(4900)] },
      { id: "simples-cenoura", name: "Cenoura", photo: photo("simples-cenoura"), prices: [single(4400)] },
      { id: "simples-maca", name: "Maçã", photo: photo("simples-maca"), prices: [single(4400)] },
      {
        id: "fitness",
        name: "Bolo fitness",
        photo: photo("fitness"),
        prices: [single(4900)],
        options: ["Chocolate", "Banana", "Uvas-passas", "Canela", "Açúcar mascavo", "Farinha de aveia"],
        optionsLabel: "Massas",
      },
    ],
  },
  {
    id: "bolos-com-cobertura",
    nav: "Com cobertura",
    title: "Bolos com cobertura",
    kicker: "Os favoritos · difícil escolher um só",
    intro:
      "Massa caseira com cobertura trufada e decoração caprichada, do clássico de chocolate ao bolo piscina.",
    layout: "compact",
    items: [
      { id: "sensacao", name: "Sensação", description: "Massa de chocolate, cobertura trufada de brigadeiro branco sabor morango e granulado ao leite.", photo: photo("cob-sensacao"), prices: [single(4900)] },
      { id: "churros", name: "Churros", description: "Massa de churros, cobertura trufada de doce de leite e granulado de caramelo.", photo: photo("cob-churros"), prices: [single(4900)] },
      { id: "frutas-vermelhas", name: "Frutas vermelhas", description: "Massa de leite, cobertura trufada de chocolate branco e geleia de frutas vermelhas com morango.", photo: photo("cob-frutas-vermelhas"), prices: [single(5500)] },
      { id: "ferrero-rocher", name: "Ferrero Rocher", description: "Massa de chocolate, cobertura de chocolate belga trufado, riscos de Nutella, amendoim xerém e brigadeiro de amendoim.", photo: photo("cob-ferrero"), prices: [single(4900)] },
      { id: "chocolate", name: "Chocolate", description: "Massa de chocolate, cobertura de chocolate belga trufado e granulado de chocolate.", photo: photo("cob-chocolate"), prices: [single(4900)] },
      { id: "brigadeiro-branco", name: "Brigadeiro branco", description: "Massa de chocolate, cobertura de chocolate branco trufado com riscos de Nutella.", photo: photo("cob-brigadeiro-branco"), prices: [single(4900)] },
      { id: "ninho-cremoso", name: "Ninho cremoso", description: "Massa de chocolate, cobertura de Ninho com chocolate trufado, leite Ninho e granulado de chocolate.", photo: photo("cob-ninho"), prices: [single(6500)] },
      { id: "fuba-goiabada-fios", name: "Fubá com fios de goiabada", description: "Massa de fubá, cobertura de brigadeiro branco trufado com fios de goiabada.", photo: photo("cob-fuba-goiabada-fios"), prices: [single(4900)] },
      { id: "limao-siciliano", name: "Limão siciliano", description: "Massa de limão siciliano, cobertura de limão e granulado de chocolate branco.", photo: photo("cob-limao"), prices: [single(4900)] },
      { id: "cenoura", name: "Cenoura", description: "Massa de cenoura, cobertura de chocolate belga trufado e granulado de chocolate.", photo: photo("cob-cenoura"), prices: [single(4900)] },
      { id: "amendoim", name: "Amendoim", description: "Massa de amendoim, cobertura trufada de doce de leite cozido e amendoim xerém.", photo: photo("cob-amendoim"), prices: [single(4900)] },
      { id: "pao-de-mel", name: "Pão de mel", description: "Massa de chocolate, cobertura trufada de doce de leite e granulado de caramelo ou chocolate.", photo: photo("cob-pao-de-mel"), prices: [single(4900)] },
      { id: "fuba-cream-cheese", name: "Fubá com cream cheese e goiabada", description: "Cobertura de cream cheese com goiabada e coração de goiabada.", photo: photo("cob-fuba-cream-cheese"), prices: [single(6500)] },
      { id: "cookies", name: "Cookies", description: "Massa de chocolate, cobertura de chocolate branco trufado com brigadeiro belga, cookies e granulado.", photo: photo("cob-cookies"), prices: [single(4900)] },
      { id: "fuba-goiabada", name: "Fubá com goiabada", description: "Massa de fubá com pedaços de goiabada e cobertura de goiabada.", photo: photo("cob-fuba-goiabada"), prices: [single(4900)] },
      { id: "chalote", name: "Chalote", description: "Massa de chocolate com brigadeiro belga trufado e brigadeiros por cima.", photo: photo("cob-chalote"), prices: [single(6900)], options: ["Cenoura", "Limão siciliano", "Fubá com goiabada e cream cheese", "Marshmallow"], optionsLabel: "Outros sabores" },
      { id: "pistache", name: "Pistache", description: "Massa de chocolate, cobertura de pistache com brigadeiro belga.", photo: photo("cob-pistache"), prices: [single(7800)] },
      { id: "pacoca", name: "Paçoca", description: "Massa de paçoca com brigadeiro de paçoca e paçoca esfarelada.", photo: photo("cob-pacoca"), prices: [single(4900)] },
      { id: "prestigio", name: "Prestígio", description: "Massa de chocolate, cobertura de brigadeiro belga com coco ralado.", photo: photo("cob-prestigio"), prices: [single(4900)] },
      { id: "nesquik", name: "Nesquik", description: "Massa de leite, cobertura de Nesquik e granulado nobre.", photo: photo("cob-neskik"), prices: [single(4900)] },
      { id: "toalha-felpuda", name: "Toalha felpuda", description: "Massa de coco, cobertura de leite condensado e coco ralado.", photo: photo("cob-toalha"), prices: [single(5200)] },
      { id: "rypado", name: "Rypado", description: "Massa de chocolate, cobertura de chocolate belga trufado com meio amargo, Nutella e Sucrilhos.", photo: photo("cob-rypado"), prices: [single(6000)] },
      { id: "bolacha-negresco", name: "Bolacha Negresco", description: "Massa de chocolate, cobertura de brigadeiro branco trufado e bolacha Negresco.", photo: photo("cob-negresco"), prices: [single(7000)] },
      { id: "merengue", name: "Merengue", description: "Massa de limão siciliano, cobertura de brigadeiro com merengue e morangos.", photo: photo("cob-merengue"), prices: [single(8900)] },
      { id: "piscina", name: "Piscina", description: "Massa de chocolate, cobertura belga trufada e morangos.", photo: photo("cob-piscina"), prices: [single(8800)] },
      { id: "piscina-cenoura", name: "Piscina de cenoura", description: "Cobertura de chocolate belga trufado com brigadeiros.", photo: photo("cob-piscina-cenoura"), prices: [single(6700)] },
      { id: "piscina-chocolate", name: "Piscina de chocolate", description: "Cobertura de caramelo salgado com ganache, morangos e Ferrero Rocher.", photo: photo("cob-piscina-chocolate"), prices: [single(7000)] },
    ],
  },
  {
    id: "bolos-gelados",
    nav: "Gelados",
    title: "Bolos gelados",
    kicker: "Por quilo · servidos gelados",
    intro: "Camadas cremosas para cortar em quadrados. Valor por quilo.",
    layout: "compact",
    items: [
      { id: "gelado-brigadeiro", name: "Brigadeiro", description: "Massa de chocolate com brigadeiro trufado.", photo: photo("gelado-brigadeiro"), prices: [kg(9000)] },
      { id: "gelado-dueto", name: "Dueto", description: "Ganache de chocolate branco e ganache de chocolate meio amargo.", photo: photo("gelado-dueto"), prices: [kg(9800)] },
      { id: "gelado-frutas-vermelhas", name: "Frutas vermelhas", description: "Massa branca com brigadeiro branco trufado.", photo: photo("gelado-frutas-vermelhas"), prices: [kg(9800)] },
      { id: "gelado-coco", name: "Coco", description: "Massa branca com cobertura de coco cremoso.", photo: photo("gelado-coco"), prices: [kg(9800)] },
      { id: "gelado-pao-de-mel", name: "Pão de mel", description: "Massa de chocolate, recheio de pão de mel e cobertura de brigadeiro trufado.", photo: photo("gelado-pao-de-mel"), prices: [kg(9800)] },
    ],
  },
];

/** Bolos e tortas recheados vendidos por quilo (sem foto individual). */
export const byKg = {
  id: "bolos-por-kg",
  nav: "Por kg",
  title: "Bolos e tortas por kg",
  kicker: "Recheados · para festas",
  intro:
    "Bolos de festa e tortas recheadas, montados no tamanho da sua comemoração.",
  photos: [
    { src: photo("fatias"), alt: "Fatia de bolo de chocolate recheado com morangos" },
    { src: photo("fatias-2"), alt: "Fatia de bolo branco recheado com creme e morangos" },
  ],
  items: [
    { name: "Merengue de morango", cents: 8500 },
    { name: "Doce de leite", cents: 8500 },
    { name: "Torta de limão", cents: 7900 },
    { name: "Frutas", cents: 8500 },
    { name: "Sonho de Valsa", cents: 8500 },
    { name: "Dois amores", cents: 7900 },
    { name: "Torta trufada", cents: 7900 },
    { name: "Ninho com Nutella", cents: 8900 },
    { name: "Floresta negra", cents: 8500 },
  ],
};

export type SweetGroup = {
  id: string;
  title: string;
  photo: string;
  photoAlt: string;
  note?: string;
  /** Preço comum ao grupo (unidade e cento). */
  prices?: Price[];
  flavors: { name: string; cents?: number }[];
  minimum: string;
};

export const sweets: SweetGroup[] = [
  {
    id: "tradicionais",
    title: "Tradicionais",
    photo: photo("doces-tradicionais"),
    photoAlt: "Bandeja com brigadeiros e beijinhos em forminhas",
    prices: [
      { label: "unidade", cents: 220 },
      { label: "cento", cents: 22000 },
    ],
    flavors: [
      { name: "Brigadeiro tradicional" },
      { name: "Brigadeiro de Ninho" },
      { name: "Beijinho" },
    ],
    note: "Brigadeiro confeitado com granulado de açúcar.",
    minimum: "Mínimo de 25 unidades por sabor",
  },
  {
    id: "especiais",
    title: "Especiais",
    photo: photo("doces-especiais"),
    photoAlt: "Brigadeiros gourmet com granulado e confeitos",
    prices: [
      { label: "unidade", cents: 320 },
      { label: "cento", cents: 32000 },
    ],
    flavors: [
      { name: "Brigadeiro gourmet" },
      { name: "Brigadeiro branco" },
      { name: "Ninho com Nutella" },
      { name: "Brigadeiro Ferrero" },
      { name: "Casadinho" },
      { name: "Cajuzinho" },
      { name: "Doce de leite com coco queimado" },
      { name: "Brigadeiro de maracujá" },
      { name: "Brigadeiro de Chocoball" },
      { name: "Brigadeiro de prestígio" },
      { name: "Brigadeiro de paçoca" },
    ],
    minimum: "Mínimo de 25 unidades por sabor",
  },
  {
    id: "premium-1",
    title: "Premium I",
    photo: photo("doces-premium-1"),
    photoAlt: "Docinhos brûlée e Romeu e Julieta em forminhas",
    prices: [
      { label: "unidade", cents: 420 },
      { label: "cento", cents: 42000 },
    ],
    flavors: [
      { name: "Brigadeiro de caramelo" },
      { name: "Brigadeiro brûlée" },
      { name: "Brigadeiro Romeu e Julieta" },
      { name: "Surpresinha de uva" },
    ],
    minimum: "Mínimo de 25 unidades por sabor",
  },
  {
    id: "premium-2",
    title: "Premium II",
    photo: photo("doces-premium-2"),
    photoAlt: "Docinhos de uva crocante",
    prices: [
      { label: "unidade", cents: 420 },
      { label: "cento", cents: 42000 },
    ],
    flavors: [
      { name: "Brigadeiro de pistache" },
      { name: "Brigadeiro de nozes" },
      { name: "Uva crocante" },
    ],
    minimum: "Mínimo de 25 unidades por sabor",
  },
  {
    id: "trufas",
    title: "Trufas",
    photo: photo("doces-trufas"),
    photoAlt: "Trufas de chocolate em forminhas",
    prices: [{ label: "unidade", cents: 420 }],
    flavors: [
      { name: "Paçoca" },
      { name: "Brigadeiro" },
      { name: "Brigadeiro branco" },
      { name: "Oreo" },
      { name: "Caramelo" },
      { name: "Cereja" },
      { name: "Coco" },
      { name: "Frutas vermelhas" },
    ],
    minimum: "Mínimo de 20 unidades por sabor",
  },
  {
    id: "bombons",
    title: "Bombons",
    photo: photo("doces-bombom"),
    photoAlt: "Bombom de morango cortado ao meio",
    flavors: [
      { name: "Bombom de morango", cents: 590 },
      { name: "Bombom de uva", cents: 400 },
    ],
    minimum: "Mínimo de 20 unidades por sabor",
  },
  {
    id: "finos",
    title: "Doces finos",
    photo: photo("doces-finos"),
    photoAlt: "Bandeja de morangos cobertos com chocolate",
    flavors: [
      { name: "Copinho de brigadeiro", cents: 480 },
      { name: "Tortinha de limão", cents: 520 },
      { name: "Damasco", cents: 600 },
      { name: "Pirâmide de Nutella crocante", cents: 520 },
      { name: "Tortinha de frutas vermelhas", cents: 520 },
      { name: "Mini brownie com doce de leite", cents: 580 },
      { name: "Mini pão de mel (P)", cents: 590 },
      { name: "Pão de mel (M)", cents: 790 },
    ],
    minimum: "Mínimo de 20 unidades por sabor",
  },
];

export const howToOrder = [
  {
    title: "Escolha",
    text: "Veja os sabores e anote as quantidades. Brigadeiros têm mínimo de 25 unidades por sabor; trufas, bombons e doces finos, 20.",
  },
  {
    title: "Chame no WhatsApp",
    text: "Bolos simples com pelo menos 1 dia de antecedência; doces para festa, com pelo menos 2 dias.",
  },
  {
    title: "Confirme com 50%",
    text: "Pix, transferência, dinheiro, débito ou crédito (crédito com acréscimo de 5%; parcelamento a combinar). Não aceitamos cartão Will Bank.",
  },
  {
    title: "Retire ou receba",
    text: "Retire no local ou peça entrega por Uber, com taxa conforme o endereço.",
  },
];
