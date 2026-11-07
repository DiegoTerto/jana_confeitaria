import type { Metadata } from "next";
import { SiteHeader, SiteFooter } from "@/components/storefront/shell";
import styles from "@/components/storefront/storefront.module.css";
import "./globals.css";
export const metadata: Metadata = {
  title: "Jana Confeitaria Artesanal",
  description: "Bolos artesanais da Jana. Conheça os sabores do nosso cardápio e encontre um carinho para compartilhar.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <a className={styles.skipLink} href="#conteudo">Pular para o conteúdo</a>
        <SiteHeader />
        <main id="conteudo" className={styles.main}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
