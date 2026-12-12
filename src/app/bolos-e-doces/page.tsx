import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Arrow, WhatsApp } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import {
  Announcement,
  SiteFooter,
  SiteHeader,
} from "@/components/site-chrome";
import { byKg, cakes, howToOrder, sweets } from "@/lib/bolos-e-doces";
import { money, whatsappLink } from "@/lib/store";

export const metadata: Metadata = {
  title: "Jana · Bolos & doces",
  description:
    "Bolos simples, bolos com cobertura, bolos gelados, bolos por kg e doces para festa feitos pela Jana. Encomendas pelo WhatsApp.",
};

const greetingText =
  "Olá, Jana! Vi o cardápio de bolos e doces e gostaria de fazer uma encomenda.";
const orderMessage =
  "Olá, Jana! Vi o cardápio de bolos e doces e gostaria de encomendar:";

const navLinks = [
  { href: "/", label: "Natal" },
  ...cakes.map((section) => ({ href: `#${section.id}`, label: section.nav })),
  { href: `#${byKg.id}`, label: byKg.nav },
  { href: "#doces", label: "Doces" },
];

export default function CakesAndSweets() {
  return (
    <>
      <a className="skip-link" href="#cardapio">
        Pular para o cardápio
      </a>
      <Announcement onChristmasPage={false} />
      <SiteHeader links={navLinks} orderMessage={greetingText} />

      <main>
        <section className="page-hero" aria-labelledby="page-title">
          <div className="page-hero__text">
            <p className="kicker">Cardápio 2026 · o ano todo</p>
            <h1 id="page-title">
              Bolos caseiros e <em>doces</em> para festa.
            </h1>
            <p className="hero__lead">
              Do bolo simples para o café aos docinhos da sua comemoração.
              Escolha aqui e encomende direto com a Jana pelo WhatsApp.
            </p>
            <nav className="chips" aria-label="Seções do cardápio">
              {navLinks.slice(1).map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
          <div className="page-hero__photo">
            <Image
              src="/bolos-e-doces/jana-bolo.webp"
              alt="Jana sorrindo e segurando um bolo com cobertura"
              fill
              preload
              sizes="(max-width: 860px) 60vw, 360px"
            />
          </div>
        </section>

        <div id="cardapio" className="menu">
          {cakes.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="menu-section"
              aria-labelledby={`${section.id}-title`}
            >
              <SectionHeader
                index={index + 1}
                id={section.id}
                kicker={section.kicker}
                title={section.title}
                intro={section.intro}
              />
              <div className="product-list product-list--compact">
                {section.items.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    section={section.title}
                    variant="compact"
                    orderMessage={orderMessage}
                  />
                ))}
              </div>
            </section>
          ))}

          <section
            id={byKg.id}
            className="menu-section"
            aria-labelledby={`${byKg.id}-title`}
          >
            <SectionHeader
              index={cakes.length + 1}
              id={byKg.id}
              kicker={byKg.kicker}
              title={byKg.title}
              intro={byKg.intro}
            />
            <div className="by-kg">
              <div className="by-kg__photos">
                {byKg.photos.map((photo) => (
                  <div className="by-kg__photo" key={photo.src}>
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 860px) 46vw, 260px"
                    />
                  </div>
                ))}
              </div>
              <ul className="price-list">
                {byKg.items.map((item) => (
                  <li key={item.name}>
                    <span className="price-list__name">{item.name}</span>
                    <span className="price-list__dots" aria-hidden="true" />
                    <span className="price-list__price">
                      {money(item.cents)}
                      <small> / kg</small>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section
            id="doces"
            className="menu-section menu-section--sweets"
            aria-labelledby="doces-title"
          >
            <SectionHeader
              index={cakes.length + 2}
              id="doces"
              kicker="Doces para festas"
              title="Docinhos"
              intro="Feitos com produtos de primeira linha e embalados em forminhas brancas ou na cor que você combinar. Se tiver uma forminha específica, envie com até 2 dias de antecedência."
            />
            <div className="sweets">
              {sweets.map((group) => (
                <article
                  className="sweet"
                  key={group.id}
                  aria-labelledby={`${group.id}-title`}
                >
                  <div className="sweet__head">
                    <div className="sweet__photo">
                      <Image
                        src={group.photo}
                        alt={group.photoAlt}
                        fill
                        sizes="96px"
                      />
                    </div>
                    <div>
                      <h3 id={`${group.id}-title`}>{group.title}</h3>
                      {group.prices && (
                        <p className="sweet__price">
                          {group.prices.map((price) => (
                            <span key={price.label}>
                              {money(price.cents)}{" "}
                              <small>
                                {price.label === "cento" ? "o cento" : "a unidade"}
                              </small>
                            </span>
                          ))}
                        </p>
                      )}
                    </div>
                  </div>
                    <ul className="sweet__flavors">
                      {group.flavors.map((flavor) => (
                        <li key={flavor.name}>
                          <span>{flavor.name}</span>
                          {flavor.cents !== undefined && (
                            <span className="sweet__flavor-price">
                              {money(flavor.cents)}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                    {group.note && <p className="sweet__note">{group.note}</p>}
                    <p className="sweet__minimum">{group.minimum}</p>
                    <a
                      className="product__order"
                      href={whatsappLink(
                        `${orderMessage} Doces ${group.title.toLowerCase()}.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Encomendar doces ${group.title} pelo WhatsApp`}
                    >
                      Encomendar <Arrow className="arrow" />
                    </a>
                </article>
              ))}
            </div>
          </section>
        </div>

        <section
          className="order"
          id="como-encomendar"
          aria-labelledby="order-title"
        >
          <div className="order__header">
            <p className="kicker">Como encomendar</p>
            <h2 id="order-title">Do pedido à sua mesa</h2>
          </div>
          <ol className="steps">
            {howToOrder.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <a
            className="button button--large"
            href={whatsappLink(greetingText)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsApp className="button__icon" />
            Encomendar pelo WhatsApp
            <Arrow className="arrow" />
          </a>
        </section>

        <aside className="teaser teaser--christmas" aria-labelledby="xmas-title">
          <div className="teaser__photos" aria-hidden="true">
            <div className="teaser__photo">
              <Image src="/cardapio/chocotone-cravejado.webp" alt="" fill sizes="160px" />
            </div>
            <div className="teaser__photo">
              <Image src="/cardapio/torta-morango.webp" alt="" fill sizes="160px" />
            </div>
          </div>
          <div className="teaser__text">
            <p className="kicker">Temporada de Natal</p>
            <h2 id="xmas-title">Chocotones, sobremesas e presentes</h2>
            <p>O cardápio especial de Natal recebe encomendas até 18 de dezembro.</p>
          </div>
          <Link className="button" href="/">
            Ver cardápio de Natal
            <Arrow className="arrow" />
          </Link>
        </aside>
      </main>

      <SiteFooter
        title="Obrigada!"
        message="Agradecemos por nos escolher. Esperamos que sua experiência seja incrível."
        orderMessage={greetingText}
        legal="Cardápio 2026"
      />
    </>
  );
}

function SectionHeader({
  index,
  id,
  kicker,
  title,
  intro,
}: {
  index: number;
  id: string;
  kicker: string;
  title: string;
  intro: string;
}) {
  return (
    <header className="menu-section__header">
      <span className="menu-section__index" aria-hidden="true">
        {String(index).padStart(2, "0")}
      </span>
      <div>
        <p className="kicker">{kicker}</p>
        <h2 id={`${id}-title`}>{title}</h2>
      </div>
      <p className="menu-section__intro">{intro}</p>
    </header>
  );
}
