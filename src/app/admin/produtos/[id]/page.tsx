import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { ProductForm } from "@/components/product-form";
import { photoUrl, type Product } from "@/lib/catalog";
export default async function EditProduct({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string }>;
}) {
  const { db } = await requireAdmin();
  const { data, error } = await db
    .from("products")
    .select("id,name,description,price_cents,photo_path,category,selling_unit")
    .eq("id", (await params).id)
    .maybeSingle();
  if (error)
    return (
      <section>
        <h1>Editar produto</h1>
        <p role="alert">Não foi possível carregar o produto.</p>
      </section>
    );
  if (!data) notFound();
  return (
    <section>
      <Link href="/admin/produtos">Voltar aos produtos</Link>
      <h1>Editar produto</h1>
      <ProductForm
        product={data as Product}
        photo={photoUrl(data.photo_path)}
      />
    </section>
  );
}
