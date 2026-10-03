import Link from "next/link";

export function AdminNavigation() {
  return (
    <nav aria-label="Painel">
      <Link href="/admin/configuracoes">Configurações</Link>
      <Link href="/admin/produtos">Produtos</Link>
      <Link href="/admin/pedidos">Pedidos</Link>
    </nav>
  );
}
