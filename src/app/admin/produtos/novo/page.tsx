import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { ProductForm } from "@/components/product-form";
export default async function NewProduct({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  await requireAdmin();
  return (
    <section>
      <Link href="/admin/produtos">Voltar aos produtos</Link>
      <h1>Cadastrar produto</h1>
      <ProductForm />
    </section>
  );
}

export const dynamic = "force-dynamic";
