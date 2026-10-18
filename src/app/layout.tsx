import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
export const metadata: Metadata = {
  title: "Jana Confeitaria Artesanal",
  description: "Encomendas feitas com carinho.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <header>
          <Link href="/" className="brand">
            Jana <small>Confeitaria Artesanal</small>
          </Link>
          <nav>
            <Link href="/">Catálogo</Link>
            <Link href="/carrinho">Minha encomenda</Link>
            <Link href="/meus-pedidos">Meus pedidos</Link>
            <Link href="/admin/configuracoes">Painel</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer>Jana Confeitaria Artesanal · Feito com carinho</footer>
      </body>
    </html>
  );
}
