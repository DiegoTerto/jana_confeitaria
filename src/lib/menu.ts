// Cardápio de Natal 2026, transcrito do PDF "Cardápio Natalino 2026".
// Preços em centavos. Fotos recortadas do próprio cardápio, em /public/cardapio.

import { bulk, single, unit, type MenuSection } from "./store";

export { money, store, whatsappLink } from "./store";
export type { MenuItem, MenuSection, Price } from "./store";

export const menu: MenuSection[] = [
  {
    id: "mini-chocotones",
    nav: "Minis",
    title: "Mini chocotones",
    kicker: "Individuais · 100 g",
    intro:
      "Massa macia, recheio generoso e cobertura caprichada. Do tamanho certo para presentear um por um.",
    layout: "grid",
    items: [
      {
        id: "mini-biscoff",
        name: "Biscoff",
        description:
          "Massa macia recheada com creme de Biscoff e doce de leite cozido, combinados com brigadeiro belga trufado. Finalizado com a bolacha Biscoff.",
        photo: "/cardapio/mini-biscoff.webp",
        prices: [unit(3700)],
      },
      {
        id: "mini-cravejado",
        name: "Cravejado",
        description:
          "Inspirado no morango cravejado: recheio cremoso de Ninho com geleia de frutas vermelhas, chocolate branco nobre e lascas crocantes de caramelo.",
        photo: "/cardapio/mini-cravejado.webp",
        prices: [unit(4000), bulk(3500)],
        isNew: true,
      },
      {
        id: "mini-ninho-nutella",
        name: "Ninho com Nutella",
        description:
          "Recheado com brigadeiro de Ninho e Nutella. Finalizado com chocolate branco e brigadeiro de Ninho.",
        photo: "/cardapio/mini-ninho-nutella.webp",
        prices: [unit(3700), bulk(3200)],
      },
      {
        id: "mini-brigadeiro",
        name: "Brigadeiro",
        description:
          "Recheado com brigadeiro meio amargo. Finalizado com chocolate, granulado e brigadeiro.",
        photo: "/cardapio/mini-brigadeiro.webp",
        prices: [unit(3700), bulk(3200)],
      },
      {
        id: "mini-kinder-bueno",
        name: "Kinder Bueno",
        description:
          "Recheado com creme 4 leites, Nutella e brigadeiro. Finalizado com chocolate branco e granulado.",
        photo: "/cardapio/mini-kinder-bueno.webp",
        prices: [unit(3700), bulk(3200)],
      },
      {
        id: "mini-ferrero-rocher",
        name: "Ferrero Rocher",
        description:
          "Recheado com brigadeiro meio amargo, Nutella e amendoim. Finalizado com chocolate e crocante de amendoim.",
        photo: "/cardapio/mini-ferrero-rocher.webp",
        prices: [unit(3800), bulk(3300)],
      },
      {
        id: "mini-chocotone",
        name: "Tradicional",
        description:
          "O chocotone clássico: massa artesanal com gotas de chocolate.",
        photo: "/cardapio/mini-chocotone.webp",
        prices: [unit(2200), bulk(1800)],
      },
    ],
  },
  {
    id: "chocotones",
    nav: "Chocotones",
    title: "Chocotones grandes",
    kicker: "Para a mesa · 800 a 900 g",
    intro:
      "Os mesmos sabores, no tamanho da ceia. Feitos para cortar na mesa e ver o recheio aparecer.",
    layout: "feature",
    items: [
      {
        id: "chocotone-cravejado",
        name: "Cravejado",
        description:
          "Novidade de 2026. Recheio cremoso de Ninho e geleia de frutas vermelhas, finalizado com chocolate branco nobre e lascas crocantes de caramelo.",
        photo: "/cardapio/chocotone-cravejado.webp",
        prices: [single(16000)],
        detail: "800 a 900 g",
        isNew: true,
      },
      {
        id: "chocotone-ferrero-rocher",
        name: "Ferrero Rocher",
        description:
          "Recheado com brigadeiro meio amargo, Nutella e amendoim. Finalizado com chocolate e crocante de amendoim.",
        photo: "/cardapio/chocotone-ferrero-rocher.webp",
        prices: [single(15500)],
        detail: "800 a 900 g",
      },
      {
        id: "chocotone-kinder-bueno",
        name: "Kinder Bueno",
        description:
          "Recheado com creme 4 leites, Nutella e brigadeiro. Finalizado com chocolate branco e granulado.",
        photo: "/cardapio/chocotone-kinder-bueno.webp",
        prices: [single(15500)],
        detail: "800 a 900 g",
      },
      {
        id: "chocotone-brigadeiro",
        name: "Brigadeiro",
        description:
          "Recheado com brigadeiro meio amargo. Finalizado com chocolate, granulado e brigadeiro.",
        photo: "/cardapio/chocotone-brigadeiro.webp",
        prices: [single(12000)],
        detail: "800 a 900 g",
      },
    ],
  },
  {
    id: "sobremesas",
    nav: "Sobremesas",
    title: "Sobremesas",
    kicker: "Para servir · cerca de 2 kg",
    intro:
      "Camadas de colher, pensadas para a mesa cheia. Cada travessa serve a família toda.",
    layout: "grid",
    items: [
      {
        id: "brownie-kinder-bueno",
        name: "Brownie com Kinder Bueno",
        description:
          "Camadas de brownie macio, creme de ganache de chocolate e ganache branco. Finalizado com pedaços de Kinder Bueno.",
        photo: "/cardapio/brownie-kinder-bueno.webp",
        prices: [single(14500)],
        detail: "Aprox. 2 kg",
      },
      {
        id: "torta-morango",
        name: "Torta de morango",
        description:
          "Base de bolacha triturada, creme branco trufado, morangos frescos e geleia de morango.",
        photo: "/cardapio/torta-morango.webp",
        prices: [single(15500)],
        detail: "Aprox. 2 kg",
      },
      {
        id: "sobremesa-pessego",
        name: "Sobremesa de pêssego",
        description:
          "Massa branca fofinha intercalada com ganache branco e pêssegos. Finalizada com pêssegos e lascas de amêndoas.",
        photo: "/cardapio/sobremesa-pessego.webp",
        prices: [single(14500)],
        detail: "Aprox. 2 kg",
      },
      {
        id: "mousse-frutas-vermelhas",
        name: "Mousse de chocolate com frutas vermelhas",
        description:
          "Massa de chocolate intercalada com geleia artesanal de frutas vermelhas e ganache cremosa. O doce do chocolate com o azedinho das frutas.",
        photo: "/cardapio/mousse-frutas-vermelhas.webp",
        prices: [single(15000)],
        detail: "Aprox. 2 kg",
      },
      {
        id: "ninho-crocante",
        name: "Ninho crocante",
        description:
          "Massa branca com camadas generosas de creme de Ninho e chocolate cremoso, finalizada com raspas crocantes de chocolate.",
        photo: "/cardapio/ninho-crocante.webp",
        prices: [single(14000)],
        detail: "Aprox. 2 kg",
      },
      {
        id: "bombom-uva",
        name: "Bombom de uva",
        description:
          "Brigadeiro branco trufado, uvas frescas e uma camada generosa de ganache de chocolate, finalizado com uvas cobertas.",
        photo: "/cardapio/bombom-uva.webp",
        prices: [single(15000)],
        detail: "Aprox. 2 kg",
      },
      {
        id: "uva-crocante",
        name: "Uva crocante",
        description:
          "Brigadeiro branco trufado com uvas fresquinhas e uma camada de Sucrilhos caramelizados. Crocância a cada colherada.",
        photo: "/cardapio/uva-crocante.webp",
        prices: [single(15000)],
        detail: "Aprox. 2 kg",
      },
      {
        id: "pote-ferrero-rocher",
        name: "Ferrero Rocher",
        description:
          "Brigadeiro belga trufado, Nutella pura, ganache de chocolate e amendoim crocante, finalizado com dois bombons Ferrero Rocher.",
        photo: "/cardapio/pote-ferrero-rocher.webp",
        prices: [single(15500)],
        detail: "Aprox. 2 kg",
      },
    ],
  },
  {
    id: "presentes",
    nav: "Presentes",
    title: "Bolos & presentes",
    kicker: "Para levar e para dar",
    intro:
      "Caixinhas, bolos e mimos embalados para o Natal. Prontos para entregar a quem você gosta.",
    layout: "grid",
    items: [
      {
        id: "kit-natal",
        name: "Kit especial de Natal",
        description:
          "Uma sacolinha presenteável com um mini chocotone no sabor de sua preferência e um panetone no vidro.",
        photo: "/cardapio/kit-natal.webp",
        prices: [single(12900)],
        options: ["Brigadeiro", "Dois Amores", "Frutas Vermelhas", "Ninho com Nutella"],
      },
      {
        id: "bolo-natalino",
        name: "Bolo natalino",
        description:
          "Massa de chocolate com recheio de brigadeiro belga e nozes.",
        photo: "/cardapio/bolo-natalino.webp",
        prices: [single(7290)],
      },
      {
        id: "bolo-frutas-cristalizadas",
        name: "Bolo de frutas cristalizadas",
        description:
          "Massa branca com frutas cristalizadas, finalizado com cereja e nozes.",
        photo: "/cardapio/bolo-frutas-cristalizadas.webp",
        prices: [single(7290)],
      },
      {
        id: "trio-pao-de-mel",
        name: "Trio de pães de mel",
        description:
          "Três pães de mel recheados com doce de leite e decorados com pasta de leite Ninho, numa caixinha pronta para presentear.",
        photo: "/cardapio/trio-pao-de-mel.webp",
        prices: [{ label: "caixa", cents: 4900 }, bulk(3500)],
      },
      {
        id: "pao-de-mel",
        name: "Pão de mel recheado",
        description:
          "Massa de pão de mel com recheio generoso de doce de leite cozido e acabamento em pasta de leite Ninho.",
        photo: "/cardapio/pao-de-mel.webp",
        prices: [unit(2300), bulk(1990, "acima de 10")],
      },
      {
        id: "palha-italiana",
        name: "Caixinha de palha italiana",
        description:
          "Seis palhas italianas nos sabores brigadeiro e leite Ninho, em caixinha de acrílico com laço e tag de Feliz Natal.",
        photo: "/cardapio/palha-italiana.webp",
        prices: [single(5900)],
        detail: "6 unidades",
      },
      {
        id: "caixa-bolachas",
        name: "Caixa de bolachas amanteigadas",
        description:
          "Seleção de 25 bolachinhas artesanais, nos sabores amanteigado tradicional e amanteigado com cacau.",
        photo: "/cardapio/caixa-bolachas.webp",
        prices: [single(5490)],
        detail: "25 unidades",
      },
      {
        id: "bolachinha-individual",
        name: "Bolachinha amanteigada",
        description:
          "Uma bolachinha numa caixinha delicada. Dá para personalizar com uma mensagem para quem vai receber.",
        photo: "/cardapio/bolachinha-individual.webp",
        prices: [unit(1900), bulk(1700, "acima de 10")],
      },
    ],
  },
];
