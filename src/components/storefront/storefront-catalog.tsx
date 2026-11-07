"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useDraft } from "@/components/cart-draft";
import { money } from "@/lib/operation";
import { Icon } from "./icon";
import styles from "./storefront.module.css";

export type StorefrontItem = {
  id: string;
  name: string;
  description: string;
  price_cents: number;
  photo: string | null;
  category: string;
  unit: "un" | "kg";
};

export type StorefrontCatalogProps = {
  products: StorefrontItem[];
  mode: "live" | "reference" | "unavailable";
  error: string | null;
};

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");
}

function ProductPhoto({ product, eager = false }: { product: StorefrontItem; eager?: boolean }) {
  return product.photo ? (
    <img src={product.photo} alt={product.name} width="600" height="680" loading={eager ? "eager" : "lazy"} />
  ) : (
    <div className={styles.noPhoto}><Icon name="cake" /><span>{product.name}</span><small>Foto em breve</small></div>
  );
}

function ProductDetails({ product, mode, canAdd, quantity, onAdd, onClose }: {
  product: StorefrontItem;
  mode: StorefrontCatalogProps["mode"];
  canAdd: boolean;
  quantity: number;
  onAdd: (product: StorefrontItem) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement;
    element?.showModal();
    return () => {
      element?.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, []);

  // close() during React's effect cleanup must not clear the selected product:
  // Strict Mode immediately runs setup again, then delivers that queued close event.
  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <button className={styles.close} type="button" onClick={onClose} aria-label="Fechar detalhes">×</button>
      <div className={styles.detail}>
        <ProductPhoto product={product} eager />
        <div><p className={styles.eyebrow}>{product.category}</p><h2 id={titleId}>{product.name}</h2><p>{product.description}</p><strong>{money(product.price_cents)} <small>/ {product.unit}</small></strong>
          {mode === "reference" ? <p className={styles.detailNote}>Valor do cardápio 2026{product.unit === "kg" ? ", por quilo" : ""}. Monte sua sacola e confira os valores. O envio de pedidos pelo site estará disponível em breve.</p> : <p className={styles.detailNote}>A Jana confirma disponibilidade, data e valor final antes do pagamento.</p>}
          {mode !== "unavailable" && <button className={styles.button} type="button" disabled={!canAdd} onClick={() => onAdd(product)}>Adicionar à encomenda <Icon name="bag" /></button>}
          {quantity > 0 && <div className={styles.detailBag}><p aria-live="polite">{quantity} {product.unit === "kg" ? "kg" : ""} na sua sacola</p><Link className={styles.textLink} href="/carrinho">Ver minha encomenda <Icon name="bag" /></Link></div>}
          <a className={styles.textLink} href="/cardapio-2026.pdf" target="_blank" rel="noreferrer">Consultar cardápio em PDF ↗</a>
        </div>
      </div>
    </dialog>
  );
}

export function StorefrontCatalog({ products, mode, error }: StorefrontCatalogProps) {
  const { draft, setDraft, ready } = useDraft(mode === "reference" ? "reference" : "live", products.map((product) => product.id));
  const [category, setCategory] = useState("Todos");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<StorefrontItem | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const categories = ["Todos", ...new Set(products.map((product) => product.category))];
  const search = normalize(query.trim());
  const filtered = products.filter((product) => (category === "Todos" || product.category === category) && normalize(`${product.name} ${product.description}`).includes(search));
  const isSelection = mode === "reference" && !expanded && !search && category === "Todos";
  const featuredNames = ["Merengue", "Pistache", "Frutas vermelhas", "Chalote"];
  const visible = isSelection ? featuredNames.flatMap((name) => filtered.filter((product) => product.name === name)) : filtered;
  const count = Object.values(draft.items).reduce((sum, quantity) => sum + quantity, 0);

  useEffect(() => {
    if (!announcement) return;
    const timer = setTimeout(() => setAnnouncement(""), 3000);
    return () => clearTimeout(timer);
  }, [announcement]);

  function canAdd(product: StorefrontItem) {
    return mode !== "unavailable" && ready && (draft.items[product.id] || 0) < 999;
  }

  function add(product: StorefrontItem) {
    if (!canAdd(product)) return;
    setDraft((current) => ({ ...current, items: { ...current.items, [product.id]: Math.min(999, (current.items[product.id] || 0) + 1) } }));
    setAnnouncement(`${product.name} adicionado à sua encomenda.`);
  }

  function clearSearch() {
    setQuery("");
    setCategory("Todos");
    setExpanded(true);
  }

  const resultText = mode === "unavailable" ? error || "Não foi possível carregar o catálogo. Tente novamente em instantes."
    : products.length === 0 ? "Ainda não há produtos cadastrados."
      : filtered.length === 0 ? "Nenhum produto encontrado. Experimente outra busca."
        : `${visible.length} ${visible.length === 1 ? "sabor" : "sabores"}${isSelection ? " · seleção para conhecer" : ""}`;

  return (
    <section id="cardapio" className={styles.catalog} aria-labelledby="catalog-title">
      <div className={styles.sectionTitle}><div><p className={styles.eyebrow}>ESCOLHA SEU PRÓXIMO MOMENTO DOCE</p><h2 id="catalog-title">É de dar <em>água na boca.</em></h2></div><a href="/cardapio-2026.pdf" target="_blank" rel="noreferrer">Cardápio completo em PDF ↗</a></div>
      {mode === "reference" && <p className={styles.referenceNote}>Escolha os sabores do cardápio 2026 e monte sua sacola. O envio de pedidos pelo site estará disponível em breve.</p>}
      {products.length > 0 && <div className={styles.filterline}>
        <div className={styles.categories} role="group" aria-label="Categorias do cardápio">{categories.map((name) => <button key={name} type="button" onClick={() => { setCategory(name); setExpanded(true); }} aria-pressed={category === name}>{name}</button>)}</div>
        <div className={styles.searchGroup}><label className={styles.search}><Icon name="search" /><input type="search" aria-label="Buscar no catálogo" placeholder="Qual o seu sabor?" value={query} onChange={(event) => setQuery(event.target.value)} /></label>{query && <button className={styles.clearSearch} type="button" onClick={clearSearch}>Limpar busca</button>}</div>
      </div>}
      <p className={styles.result} role="status">{resultText}</p>
      <div className={styles.grid}>{visible.map((product) => <article key={product.id} className={styles.product}>
        <button className={styles.productImage} type="button" onClick={() => setSelected(product)} aria-label={`Ver detalhes de ${product.name}`}><ProductPhoto product={product} /><span>{product.category}</span><i aria-hidden="true">↗</i></button>
        <div className={styles.productMeta}><h3><button type="button" onClick={() => setSelected(product)}>{product.name}</button></h3><p>{product.description}</p><div><strong>{money(product.price_cents)}<small> / {product.unit}</small></strong>
          {mode !== "unavailable" && <button className={styles.add} type="button" aria-label="Adicionar à encomenda" title={`Adicionar ${product.name} à encomenda`} disabled={!canAdd(product)} onClick={() => add(product)}>+</button>}
        </div></div>
      </article>)}</div>
      {filtered.length === 0 && products.length > 0 && <div className={styles.empty}><Icon name="search" /><h3>Nenhum sabor por aqui.</h3><p>Tente outro nome ou escolha uma categoria.</p><button className={styles.button} type="button" onClick={clearSearch}>Ver todos os sabores</button></div>}
      {isSelection && <button className={`${styles.outline} ${styles.seeAll}`} type="button" onClick={() => setExpanded(true)}>Explorar os {products.length} sabores <Icon name="arrow" /></button>}
      {mode !== "unavailable" && <div className={styles.cartSummary}><p>{ready ? count : 0} item(ns) na sua encomenda</p><Link className={styles.button} href="/carrinho">Ver minha encomenda <Icon name="bag" /></Link></div>}
      <div className={`${styles.toast} ${announcement ? styles.toastVisible : ""}`} aria-live="polite" aria-atomic="true">{announcement && `✓ ${announcement}`}</div>
      {selected && <ProductDetails product={selected} mode={mode} canAdd={canAdd(selected)} quantity={draft.items[selected.id] || 0} onAdd={add} onClose={() => setSelected(null)} />}
    </section>
  );
}
