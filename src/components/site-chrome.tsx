import Link from "next/link";
import { store, whatsappLink } from "@/lib/store";
import { Instagram, Star, WhatsApp } from "./icons";

type NavLink = { href: string; label: string };

/** Faixa do topo: sempre aponta para o cardápio de Natal, o foco da temporada. */
export function Announcement({ onChristmasPage }: { onChristmasPage: boolean }) {
  return (
    <p className="announcement">
      <Star className="announcement__star" />
      {onChristmasPage ? (
        <>Encomendas de Natal até {store.orderDeadline}</>
      ) : (
        <Link href="/" className="announcement__link">
          Cardápio de Natal: encomendas até {store.orderDeadline}
        </Link>
      )}
      <Star className="announcement__star" />
    </p>
  );
}

export function SiteHeader({
  links,
  orderMessage,
}: {
  links: NavLink[];
  orderMessage: string;
}) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="brand" href="/" aria-label="Jana, página inicial">
          <span className="brand__name">Jana</span>
          <span className="brand__tagline">{store.tagline}</span>
        </Link>
        <nav className="site-nav" aria-label="Navegação principal">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <a
          className="button button--small"
          href={whatsappLink(orderMessage)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsApp className="button__icon" />
          Encomendar
        </a>
      </div>
    </header>
  );
}

export function SiteFooter({
  title,
  message,
  orderMessage,
  legal,
}: {
  title: string;
  message: string;
  orderMessage: string;
  legal: string;
}) {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__wish">
          <p className="site-footer__title">
            <em>{title}</em>
          </p>
          <p>{message}</p>
        </div>
        <ul className="site-footer__contacts">
          <li>
            <a
              href={whatsappLink(orderMessage)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsApp className="button__icon" />
              {store.whatsappDisplay}
            </a>
          </li>
          <li>
            <a
              href={`https://instagram.com/${store.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram className="button__icon" />@{store.instagram}
            </a>
          </li>
          <li>
            <Link href="/">Cardápio de Natal</Link>
          </li>
          <li>
            <Link href="/bolos-e-doces">Bolos & doces</Link>
          </li>
        </ul>
      </div>
      <p className="site-footer__legal">
        Jana · {store.tagline} · {legal}
      </p>
    </footer>
  );
}
