"use client";
import { useState, type ReactNode } from "react";
import type { Product } from "@/lib/catalog";
import { money } from "@/lib/operation";
export function ProductArt({
  name,
  photo,
}: {
  name: string;
  photo: string | null;
}) {
  return (
    <div className="product-art">
      {photo ? (
        <img src={photo} alt={name} />
      ) : (
        <>
          <svg viewBox="0 0 200 180" aria-hidden="true">
            <ellipse cx="100" cy="147" rx="75" ry="12" fill="#dfc7af" />
            <path d="M43 88h114v55H43z" fill="#b75234" />
            <path
              d="M43 87q0-23 57-23t57 23q-8 19-21 3-12 19-24 0-12 18-24 0-13 19-25 0-13 17-20-3"
              fill="#fff7df"
            />
            <ellipse cx="100" cy="67" rx="55" ry="14" fill="#f5dfba" />
            <circle cx="84" cy="61" r="7" fill="#b75234" />
            <circle cx="112" cy="57" r="7" fill="#b75234" />
          </svg>
          <small>Ilustração · foto em breve</small>
        </>
      )}
    </div>
  );
}
export function Catalog({
  products,
  photos,
  children,
}: {
  products: Product[];
  photos: Record<string, string | null>;
  children?: (product: Product) => ReactNode;
}) {
  const [search, setSearch] = useState("");
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLocaleLowerCase("pt-BR");
  const filtered = products.filter((product) =>
    normalize(product.name).includes(normalize(search.trim())),
  );
  return (
    <>
      <div className="catalog-search">
        <label>
          Buscar no catálogo
          <input
            type="search"
            placeholder="Qual doce você procura?"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        {search && (
          <button
            type="button"
            className="secondary"
            onClick={() => setSearch("")}
          >
            Limpar busca
          </button>
        )}
      </div>
      <p role="status" className="catalog-result">
        {products.length === 0
          ? "Ainda não há produtos cadastrados."
          : filtered.length === 0
            ? "Nenhum produto encontrado. Experimente outra busca."
            : `${filtered.length} produto${filtered.length === 1 ? "" : "s"} encontrado${filtered.length === 1 ? "" : "s"}.`}
      </p>
      <div className="product-grid">
        {filtered.map((product) => (
          <article className="product-card" key={product.id}>
            <ProductArt
              name={product.name}
              photo={photos[product.id] || null}
            />
            <h2>{product.name}</h2>
            <p>{product.description}</p>
            <strong>{money(product.price_cents)}</strong>
            {children?.(product)}
          </article>
        ))}
      </div>
    </>
  );
}
