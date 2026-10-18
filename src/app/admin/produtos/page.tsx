import { AdminNavigation } from "@/components/admin-navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { money } from "@/lib/operation";
export const dynamic = "force-dynamic";
export default async function Products({
  searchParams,
}: {
  searchParams: Promise<{ salvo?: string; erro?: string }>;
}) {
  const { db } = await requireAdmin();
  const { data, error } = await db
    .from("products")
    .select("id,name,price_cents")
    .order("name");
  const params = await searchParams;
  return (
    <section>
      <AdminNavigation />
      <h1>Produtos</h1>
      <p>Mantenha as informações reais do catálogo da Jana.</p>
      <Link className="button" href="/admin/produtos/novo">
        Cadastrar produto
      </Link>
      {params.salvo && (
        <p role="status" className="success">
          Produto salvo.
        </p>
      )}
      {(error || params.erro) && (
        <p role="alert">
          Não foi possível carregar ou salvar os produtos. Verifique a
          configuração da loja.
        </p>
      )}
      {!error && !data?.length && <p>Ainda não há produtos cadastrados.</p>}
      <div className="admin-products">
        {data?.map((product) => (
          <article key={product.id}>
            <div>
              <h2>{product.name}</h2>
              <p>{money(product.price_cents)}</p>
            </div>
            <Link
              href={`/admin/produtos/${product.id}`}
              aria-label={`Editar ${product.name}`}
            >
              Editar
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
