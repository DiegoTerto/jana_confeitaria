import { readFile } from "node:fs/promises";
import path from "node:path";
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
const menu = JSON.parse(await readFile(new URL("../src/lib/official-menu.json", import.meta.url), "utf8"));
const apply = process.argv.includes("--apply");
console.log(`Cardápio oficial: ${menu.length} bolos; ${menu.filter((cake) => cake.unit === "kg").length} vendidos por kg.`);
if (!apply) {
  console.log("Prévia: importação adiciona somente produtos ausentes e suas fotos. Use --apply com as credenciais locais configuradas.");
  process.exit(0);
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Configure a URL e a chave de serviço localmente antes da importação.");
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const { data: existing, error: readError } = await db.from("products").select("id,name");
if (readError) throw new Error("Não foi possível ler o catálogo. Confira a conexão e aplique as migrações.");
const ids = new Set((existing || []).map((product) => product.id));
for (const cake of menu) {
  if (!ids.has(cake.product_id) && existing.some((product) => product.name.trim().toLocaleLowerCase("pt-BR") === cake.name.toLocaleLowerCase("pt-BR"))) {
    throw new Error("Já existe um sabor oficial com outro identificador. A importação foi interrompida para evitar duplicatas ou substituir alterações.");
  }
}
let inserted = 0;
for (const cake of menu) {
  if (ids.has(cake.product_id)) continue;
  let photoPath = null;
  if (cake.image) {
    const absolute = path.resolve("public", `.${cake.image}`);
    const imageRoot = `${path.resolve("public/images/bolos")}${path.sep}`;
    if (!absolute.startsWith(imageRoot)) throw new Error("Imagem fora do diretório do cardápio.");
    photoPath = `${cake.product_id}/${cake.product_id}.webp`;
    const { error } = await db.storage.from("product-photos").upload(photoPath, await readFile(absolute), { contentType: "image/webp", upsert: false });
    if (error && error.statusCode !== "409" && error.statusCode !== 409) throw new Error(`Não foi possível importar a foto de ${cake.name}. A execução pode ser retomada.`);
  }
  const { error } = await db.from("products").insert({ id: cake.product_id, name: cake.name, description: cake.description, price_cents: cake.price_cents, category: cake.category, selling_unit: cake.unit, photo_path: photoPath });
  if (error) throw new Error(`Não foi possível cadastrar ${cake.name}. Confira as migrações antes de retomar.`);
  inserted++;
  console.log(`Cadastrado: ${cake.name} (${cake.unit}).`);
}
console.log(`Concluído: ${inserted} adicionado(s); ${menu.length - inserted} já existente(s), preservado(s).`);
