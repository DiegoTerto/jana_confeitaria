"use server";
import { requireAdmin } from "@/lib/auth";
import { centsFromInput } from "@/lib/operation";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
export async function saveProduct(
  _previous: { error: string } | null,
  form: FormData,
) {
  const { db } = await requireAdmin();
  const id = String(form.get("id") || "");
  const name = String(form.get("name") || "").trim();
  const description = String(form.get("description") || "").trim();
  const price = centsFromInput(String(form.get("price") || ""));
  const category = String(form.get("category") || "Da cozinha da Jana").trim();
  const sellingUnit = String(form.get("selling_unit") || "un");
  const photo = form.get("photo");
  const allowed: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  if (
    !name ||
    name.length > 120 ||
    !description ||
    description.length > 2000 ||
    !price ||
    !category || category.length > 80 || !["un", "kg"].includes(sellingUnit) ||
    (id && !/^[0-9a-f-]{36}$/.test(id)) ||
    (photo instanceof File &&
      photo.size > 0 &&
      (photo.size > 5242880 || !allowed[photo.type]))
  )
    return { error: "validacao" };
  let previousPhoto: string | null = null;
  if (id) {
    const { data, error } = await db
      .from("products")
      .select("photo_path")
      .eq("id", id)
      .single();
    if (error || !data) return { error: "salvar" };
    previousPhoto = data.photo_path;
  }
  const productId = id || crypto.randomUUID();
  let path = form.get("remove_photo") === "on" ? null : previousPhoto;
  let uploaded: string | null = null;
  if (photo instanceof File && photo.size > 0) {
    uploaded = `${productId}/${crypto.randomUUID()}.${allowed[photo.type]}`;
    const { error } = await db.storage
      .from("product-photos")
      .upload(uploaded, photo, { contentType: photo.type });
    if (error) return { error: "foto" };
    path = uploaded;
  }
  const values = { name, description, price_cents: price, photo_path: path, category, selling_unit: sellingUnit };
  const result = id
    ? await db
        .from("products")
        .update(values)
        .eq("id", id)
        .select("id")
        .single()
    : await db
        .from("products")
        .insert({ id: productId, ...values })
        .select("id")
        .single();
  if (result.error) {
    if (uploaded) await db.storage.from("product-photos").remove([uploaded]);
    return { error: "salvar" };
  }
  if (previousPhoto && previousPhoto !== path)
    await db.storage.from("product-photos").remove([previousPhoto]);
  revalidatePath("/");
  revalidatePath("/admin/produtos");
  redirect("/admin/produtos?salvo=1");
}
