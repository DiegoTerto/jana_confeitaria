import "server-only";
import { redirect } from "next/navigation";
import { hasSupabase, supabaseServer } from "./supabase/server";
export async function requireAdmin() {
  if (!hasSupabase()) redirect("/admin/login");
  const db = await supabaseServer();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data } = await db
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!data) redirect("/admin/login?erro=permissao");
  return { db, user };
}
export async function requireCustomer() {
  if (!hasSupabase()) redirect("/acesso");
  const db = await supabaseServer();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user?.phone || !user.phone_confirmed_at) redirect("/acesso");
  return { db, user };
}
