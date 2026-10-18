import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { test as base, expect, isolatedSupabase } from "./fixtures";
export const test = base.extend<{
  customerSession: { email: string; phone: string };
  orderProducts: { cake: string; sweets: string };
}>({
  customerSession: async ({ context, baseURL }, use) => {
    if (!isolatedSupabase) throw new Error("Somente Supabase isolado.");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false },
    });
    const email = `jana-customer-${crypto.randomUUID()}@example.test`;
    const phone = `55119${String(Math.floor(Math.random() * 100000000)).padStart(8, "0")}`;
    const { data: created, error } = await service.auth.admin.createUser({
      email,
      email_confirm: true,
      phone,
      phone_confirm: true,
    });
    if (error || !created.user)
      throw error || new Error("Fixture cliente não criada");
    try {
      const { data: link, error: linkError } =
        await service.auth.admin.generateLink({ type: "magiclink", email });
      if (linkError || !link.properties)
        throw linkError || new Error("Sessão fixture indisponível");
      const session = createServerClient(
        url,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          cookies: {
            getAll: () => [],
            setAll: async (cookies) => {
              await context.addCookies(
                cookies.map((cookie) => ({
                  name: cookie.name,
                  value: cookie.value,
                  url: baseURL!,
                  httpOnly: cookie.options.httpOnly ?? false,
                  secure: false,
                  sameSite: "Lax" as const,
                })),
              );
            },
          },
        },
      );
      const { error: verifyError } = await session.auth.verifyOtp({
        token_hash: link.properties.hashed_token,
        type: "magiclink",
      });
      if (verifyError) throw verifyError;
      await use({ email, phone });
    } finally {
      await service.auth.admin.deleteUser(created.user.id);
    }
  },
  orderProducts: async ({}, use) => {
    if (!isolatedSupabase) throw new Error("Somente Supabase isolado.");
    const service = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } },
    );
    const marker = crypto.randomUUID().slice(0, 8);
    const cake = `Bolo teste ${marker}`,
      sweets = `Docinhos teste ${marker}`;
    const { data, error } = await service
      .from("products")
      .insert([
        {
          name: cake,
          description: "Fixture removida ao fim do teste",
          price_cents: 8000,
        },
        {
          name: sweets,
          description: "Fixture removida ao fim do teste",
          price_cents: 2500,
        },
      ])
      .select("id");
    if (error || !data)
      throw error || new Error("Produtos fixture indisponíveis");
    try {
      await use({ cake, sweets });
    } finally {
      await service
        .from("products")
        .delete()
        .in(
          "id",
          data.map((p) => p.id),
        );
    }
  },
});
export { expect, isolatedSupabase };
