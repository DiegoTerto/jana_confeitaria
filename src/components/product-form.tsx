"use client";
import { useActionState, useState } from "react";
import type { Product } from "@/lib/catalog";
import { saveProduct } from "@/app/admin/produtos/actions";
export function ProductForm({
  product,
  photo,
}: {
  product?: Product;
  photo?: string | null;
}) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const error = state?.error;
  const [name, setName] = useState(product?.name || "");
  const [description, setDescription] = useState(product?.description || "");
  const [price, setPrice] = useState(
    product ? (product.price_cents / 100).toFixed(2) : "",
  );
  return (
    <>
      {error && (
        <p role="alert">
          {error === "validacao"
            ? "Preencha nome, descrição e preço positivo. A foto deve ser JPG, PNG ou WebP de até 5 MB."
            : error === "foto"
              ? "Não foi possível enviar a foto. Verifique o arquivo e tente novamente."
              : "Não foi possível salvar o produto. Tente novamente."}
        </p>
      )}
      <form action={action}>
        <input type="hidden" name="id" value={product?.id || ""} />
        <label>
          Nome
          <input
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={120}
            required
          />
        </label>
        <label>
          Descrição
          <textarea
            name="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={2000}
            rows={4}
            required
          />
        </label>
        <label>
          Categoria
          <input name="category" maxLength={80} defaultValue={product?.category || "Da cozinha da Jana"} required />
        </label>
        <label>
          Unidade de venda
          <select name="selling_unit" defaultValue={product?.selling_unit || "un"}><option value="un">Unidade</option><option value="kg">Quilo (kg)</option></select>
        </label>
        <label>
          Preço (R$)
          <input
            name="price"
            inputMode="decimal"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            required
          />
        </label>
        {photo && (
          <>
            <img
              className="admin-photo"
              src={photo}
              alt={`Foto atual de ${product?.name}`}
            />
            <label className="checkbox-label">
              <input type="checkbox" name="remove_photo" />
              Remover foto atual
            </label>
          </>
        )}
        <label>
          Foto (opcional)
          <input
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
          />
        </label>
        <small>
          JPG, PNG ou WebP de até 5 MB. Sem foto, o catálogo exibe uma
          ilustração identificada.
        </small>
        <button disabled={pending}>
          {pending ? "Salvando…" : "Salvar produto"}
        </button>
      </form>
    </>
  );
}
