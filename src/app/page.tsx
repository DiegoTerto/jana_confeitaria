import Image from "next/image";
import Link from "next/link";
import { Arrow, Instagram, Sprig, Star, WhatsApp } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import {
  Announcement,
  SiteFooter,
  SiteHeader,
} from "@/components/site-chrome";
import { menu, store, whatsappLink } from "@/lib/menu";

const greetingText =
  "Olá, Jana! Vi o cardápio de Natal e gostaria de fazer uma encomenda.";
const greeting = whatsappLink(greetingText);
const orderMessage =
  "Olá, Jana! Vi o cardápio de Natal e gostaria de encomendar:";

const navLinks = [
  ...menu.map((section) => ({ href: `#${section.id}`, label: section.nav })),
  { href: "#como-encomendar", label: "Como encomendar" },
  { href: "/bolos-e-doces", label: "Bolos & doces" },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#cardapio">
        Pular para o cardápio
      </a>

      <Announcement onChristmasPage />
      <SiteHeader links={navLinks} orderMessage={greetingText} />

      <main>
        <section className="hero" id="inicio" aria-labelledby="hero-title">
          <div className="hero__text">
            <p className="kicker">Cardápio de Natal · 2026</p>
            <h1 id="hero-title">
              Um Natal feito <em>à mão</em>, para dividir à mesa.
            </h1>
            <p className="hero__lead">
              Chocotones recheados, sobremesas de travessa e caixinhas para
              presentear. Tudo preparado pela Jana, por encomenda, para a sua
              ceia.
            </p>
            <div className="hero__actions">
              <a className="button" href="#cardapio">
                Ver o cardápio
              </a>
              <a
                className="button button--ghost"
                href={greeting}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsApp className="button__icon" />
                Falar com a Jana
              </a>
            </div>
          </div>

          <div className="hero__media">
            <div className="hero__arch">
              <Image
                src="/cardapio/jana-mini-panetone.webp"
                alt="Jana segurando um mini panetone de Biscoff em frente à árvore de Natal"
                fill
                preload
                sizes="(max-width: 860px) 80vw, 460px"
              />
            </div>
            <div className="hero__inset">
              <Image
                src="/cardapio/mini-chocotones.webp"
                alt="Fileira de mini chocotones com coberturas variadas"
                fill
                sizes="220px"
              />
            </div>
            <div className="seal" aria-hidden="true">
              <Star className="seal__star" />
              <span className="seal__top">Encomendas</span>
              <span className="seal__date">até 18/12</span>
            </div>
          </div>
        </section>

        <ul className="facts" aria-label="Informações de Natal">
          <li>
            <span className="facts__label">Encomendas</span>
            <span className="facts__value">até {store.orderDeadline}</span>
          </li>
          <li>
            <span className="facts__label">Retirada</span>
            <span className="facts__value">{store.pickup.date}</span>
          </li>
          <li>
            <span className="facts__label">Entrega</span>
            <span className="facts__value">Uber ou motoboy, sob consulta</span>
          </li>
        </ul>

        <div id="cardapio" className="menu">
          {menu.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className={`menu-section menu-section--${section.layout}`}
              aria-labelledby={`${section.id}-title`}
            >
              <header className="menu-section__header">
                <span className="menu-section__index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="kicker">{section.kicker}</p>
                  <h2 id={`${section.id}-title`}>{section.title}</h2>
                </div>
                <p className="menu-section__intro">{section.intro}</p>
              </header>
              <div
                className={
                  section.layout === "feature"
                    ? "product-list product-list--feature"
                    : "product-list"
                }
              >
                {section.items.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    section={section.title}
                    variant={section.layout}
                    orderMessage={orderMessage}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className="about" aria-labelledby="about-title">
          <div className="about__photo">
            <Image
              src="/cardapio/jana-chocotone.webp"
              alt="Jana sorrindo enquanto abre um chocotone recheado"
              fill
              sizes="(max-width: 860px) 92vw, 480px"
            />
          </div>
          <div className="about__text">
            <p className="kicker">Quem faz</p>
            <h2 id="about-title">
              Cada encomenda passa pelas mãos da <em>Jana</em>.
            </h2>
            <p>
              Do recheio à fita da caixinha, cada doce deste cardápio é
              preparado pela própria Jana. Por isso, vale garantir a sua
              encomenda com antecedência.
            </p>
            <p>
              Acompanhe as fornadas, as novidades e os bastidores no Instagram.
            </p>
            <a
              className="text-link"
              href={`https://instagram.com/${store.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram className="text-link__icon" />@{store.instagram}
            </a>
          </div>
        </section>

        <section
          className="order"
          id="como-encomendar"
          aria-labelledby="order-title"
        >
          <div className="order__header">
            <Sprig className="sprig" />
            <p className="kicker">Como encomendar</p>
            <h2 id="order-title">Garanta o seu Natal em quatro passos</h2>
          </div>
          <ol className="steps">
            <li>
              <h3>Escolha seus doces</h3>
              <p>
                Navegue pelo cardápio e anote os sabores e as quantidades.
                Mini chocotones e pães de mel têm preço especial a partir de 10
                unidades.
              </p>
            </li>
            <li>
              <h3>Chame no WhatsApp</h3>
              <p>
                Envie seu pedido para {store.whatsappDisplay} até{" "}
                {store.orderDeadline}. A Jana confirma disponibilidade e valor
                com você.
              </p>
            </li>
            <li>
              <h3>Confirme com o sinal</h3>
              <p>
                A encomenda é confirmada com 50% do valor, por Pix ou cartão
                de crédito (com juros da maquininha).
              </p>
            </li>
            <li>
              <h3>Retire ou receba</h3>
              <p>
                Retirada em {store.pickup.date}, na {store.pickup.address}. Ou
                entregamos via Uber ou motoboy, com valor sob consulta.
              </p>
            </li>
          </ol>
          <a
            className="button button--large"
            href={greeting}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsApp className="button__icon" />
            Encomendar pelo WhatsApp
            <Arrow className="arrow" />
          </a>
        </section>

        <aside className="teaser" aria-labelledby="teaser-title">
          <div className="teaser__photos" aria-hidden="true">
            <div className="teaser__photo">
              <Image
                src="/bolos-e-doces/cob-ferrero.webp"
                alt=""
                fill
                sizes="160px"
              />
            </div>
            <div className="teaser__photo">
              <Image
                src="/bolos-e-doces/doces-especiais.webp"
                alt=""
                fill
                sizes="160px"
              />
            </div>
          </div>
          <div className="teaser__text">
            <p className="kicker">O ano todo</p>
            <h2 id="teaser-title">Bolos caseiros e doces para festa</h2>
            <p>
              Além do Natal, a Jana faz bolos simples, bolos com cobertura,
              bolos gelados e docinhos para festas.
            </p>
          </div>
          <Link className="button button--ghost" href="/bolos-e-doces">
            Ver cardápio completo
            <Arrow className="arrow" />
          </Link>
        </aside>
      </main>

      <SiteFooter
        title="Feliz Natal"
        message="Que o seu Natal seja repleto de amor, união, paz e muitas delícias. Obrigada por fazer parte do nosso."
        orderMessage={greetingText}
        legal="Cardápio de Natal 2026"
      />
    </>
  );
}
