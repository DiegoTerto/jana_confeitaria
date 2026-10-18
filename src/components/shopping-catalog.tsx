"use client";
import Link from "next/link";
import { Catalog } from "./catalog";
import { useDraft } from "./cart-draft";
import type { Product } from "@/lib/catalog";
export function ShoppingCatalog({
  products,
  photos,
}: {
  products: Product[];
  photos: Record<string, string | null>;
}) {
  const { draft, setDraft, ready } = useDraft();
  return (
    <>
      <Catalog products={products} photos={photos}>
        {(product) => (
          <button
            type="button"
            disabled={!ready || (draft.items[product.id] || 0) >= 999}
            onClick={() =>
              setDraft((current) => ({
                ...current,
                items: {
                  ...current.items,
                  [product.id]: (current.items[product.id] || 0) + 1,
                },
              }))
            }
          >
            Adicionar à encomenda
          </button>
        )}
      </Catalog>
      <div className="cart-summary">
        <p>
          {Object.values(draft.items).reduce((sum, q) => sum + q, 0)} item(ns)
          na sua encomenda
        </p>
        <Link className="button" href="/carrinho">
          Ver minha encomenda
        </Link>
      </div>
    </>
  );
}
