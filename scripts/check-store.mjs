import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });

const checks = [];
const record = (name, ready, detail) => checks.push({ name, ready, detail });
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
record("Conexão Supabase", Boolean(url && key), url && key ? "Configurada no ambiente local." : "URL e chave pública ainda não configuradas.");
record("Chave de serviço", Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY), process.env.SUPABASE_SERVICE_ROLE_KEY ? "Presente; valor omitido." : "Pendente para operações administrativas do servidor.");

if (url && key) {
  try {
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const [settings, hours, products] = await Promise.all([
      db.from("settings").select("delivery_fee_cents").eq("id", true).maybeSingle(),
      db.from("opening_hours").select("weekday"),
      db.from("products").select("id", { count: "exact", head: true }),
    ]);
    record("Operação da loja", !settings.error && Boolean(settings.data) && !hours.error && hours.data?.length === 7, settings.error || hours.error ? "Não foi possível consultar as tabelas. Confira conexão e migrações." : settings.data && hours.data?.length === 7 ? "Taxa e sete dias da agenda encontrados." : "Agenda ou taxa incompleta.");
    record("Catálogo cadastrado", !products.error && products.count > 0, products.error ? "Tabela de produtos indisponível. Confira as migrações." : `${products.count || 0} produto(s) cadastrado(s).`);
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
      const guestColumn = await service.from("orders").select("guest_access_hash", { head: true }).limit(1);
      record("Pedidos sem conta", !guestColumn.error, guestColumn.error ? "A chave de serviço ou a migração de pedidos sem conta precisa de configuração." : "Estrutura de acompanhamento privado encontrada. Não exige WhatsApp ou login do cliente.");
    }
  } catch {
    record("Consulta aos serviços", false, "Não foi possível concluir as consultas. Nenhuma credencial foi exibida.");
  }
}

record("Finalização sem conta", Boolean(url && key && process.env.SUPABASE_SERVICE_ROLE_KEY), "O cliente informa um telefone para contato. O envio precisa de banco e chave do servidor; nenhum provedor de códigos é necessário.");
console.log("Verificação da loja (somente leitura; nenhum pedido ou cobrança é criado)");
for (const check of checks) console.log(`${check.ready ? "OK" : "PENDENTE"} — ${check.name}: ${check.detail}`);
process.exitCode = checks.every((check) => check.ready) ? 0 : 2;
