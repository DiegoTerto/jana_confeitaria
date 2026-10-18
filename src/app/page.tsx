import { ShoppingCatalog } from "@/components/shopping-catalog";
import { loadProducts, photoUrl } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function Home() {
  const { products, error } = await loadProducts();
  return (
    <>
      <div className="catalog-hero">
        <p className="eyebrow">Feito à mão, para compartilhar</p>
        <h1>Um carinho em forma de doce.</h1>
        <p>
          Bolos e docinhos artesanais para transformar encontros em boas
          lembranças.
        </p>
      </div>
      <aside className="payment-notice">
        <strong>Você não paga ao enviar a solicitação.</strong>
        <p>
          A Jana analisa sua encomenda, combina os detalhes com você e só depois
          confirma o valor e envia a cobrança PIX.
        </p>
      </aside>
      <section className="catalog-section">
        <p className="eyebrow">Da cozinha da Jana</p>
        <h2>Nosso catálogo</h2>
        {error ? (
          <p role="status">{error}</p>
        ) : (
          <ShoppingCatalog
            products={products}
            photos={Object.fromEntries(
              products.map((product) => [
                product.id,
                photoUrl(product.photo_path),
              ]),
            )}
          />
        )}
      </section>
    </>
  );
}
