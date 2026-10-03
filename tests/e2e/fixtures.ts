import { test as base, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
export const isolatedSupabase =
  process.env.E2E_SUPABASE_ISOLATED === "true" &&
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
export const test = base.extend<{
  adminAccount: { email: string; password: string };
}>({
  adminAccount: async ({}, use) => {
    if (!isolatedSupabase)
      throw new Error(
        "Configure uma instância Supabase isolada antes de executar este teste.",
      );
    const db = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } },
    );
    const account = {
      email: `jana-e2e-${crypto.randomUUID()}@example.test`,
      password: `E2e-${crypto.randomUUID()}!`,
    };
    const { data, error } = await db.auth.admin.createUser({
      ...account,
      email_confirm: true,
    });
    if (error || !data.user)
      throw error || new Error("Falha ao provisionar fixture");
    const uid = data.user.id;
    try {
      const { error: membershipError } = await db
        .from("admin_users")
        .insert({ user_id: uid });
      if (membershipError) throw membershipError;
      await use(account);
    } finally {
      await db.auth.admin.deleteUser(uid);
    }
  },
});
export { expect };
