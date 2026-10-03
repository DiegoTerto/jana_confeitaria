import { login } from "./actions";
import { hasSupabase } from "@/lib/supabase/server";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;
  return (
    <section>
      <h1>Entrar no painel</h1>
      <p>Acesso exclusivo da administradora.</p>
      {!hasSupabase() && (
        <p className="notice">
          Configure a conexão com o Supabase para habilitar o painel.
        </p>
      )}
      {erro && (
        <p role="alert">
          {erro === "permissao"
            ? "Sua conta não tem permissão administrativa."
            : erro === "configuracao"
              ? "Supabase não configurado."
              : "Não foi possível entrar. Verifique e-mail e senha."}
        </p>
      )}
      <form action={login}>
        <label>
          E-mail
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label>
          Senha
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
        <button disabled={!hasSupabase()}>Entrar</button>
      </form>
    </section>
  );
}
