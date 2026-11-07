import Link from "next/link";
import { Icon } from "./icon";
import styles from "./storefront.module.css";

function Brand() {
  return (
    <Link className={styles.brand} href="/" aria-label="Jana Confeitaria Artesanal, início">
      <Icon name="cake" />
      <span>Jana<small>CONFEITARIA ARTESANAL</small></span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <>
      <div className={styles.announcement}>Um carinho em forma de bolo <span aria-hidden="true">✦</span> Conheça o nosso cardápio 2026</div>
      <header className={styles.header}>
        <Brand />
        <nav aria-label="Navegação principal">
          <Link href="/#cardapio">Nosso cardápio</Link>
          <Link href="/#sobre">Feito pela Jana</Link>
          <Link href="/#como-pedir">Como encomendar</Link>
        </nav>
        <Link className={styles.bagLink} href="/carrinho" aria-label="Minha encomenda">
          <Icon name="bag" /><span>Minha encomenda</span><span aria-hidden="true">↗</span>
        </Link>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <Brand />
      <p>Doçura em cada pedaço.<br />Felicidade em cada mordida.</p>
      <a href="https://www.instagram.com/bolos_caseiros_da_jana_/" target="_blank" rel="noreferrer">
        Acompanhe nossas doçuras ↗<small>@bolos_caseiros_da_jana_</small>
      </a>
      <div className={styles.footerBottom}>
        <span>Jana Confeitaria Artesanal · feito com carinho</span>
        <nav aria-label="Acesso à loja"><Link href="/meus-pedidos">Meus pedidos</Link><Link href="/admin/configuracoes">Painel</Link></nav>
      </div>
    </footer>
  );
}
