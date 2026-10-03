"use server";
import { redirect } from "next/navigation";
import { hasSupabase, supabaseServer } from "@/lib/supabase/server";
export async function login(form: FormData) {
  if (!hasSupabase()) redirect("/admin/login?erro=configuracao");
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  const db = await supabaseServer();
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error || !data.user) redirect("/admin/login?erro=credenciais");
  const { data: admin } = await db
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!admin) {
    await db.auth.signOut();
    redirect("/admin/login?erro=permissao");
  }
  redirect("/admin/configuracoes");
}
export async function logout() {
  const db = await supabaseServer();
  await db.auth.signOut();
  redirect("/admin/login");
}
