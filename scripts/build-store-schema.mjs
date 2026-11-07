import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const files = (await readdir(path.join(root, "supabase/migrations"))).filter((name) => /^\d+_[a-z0-9_]+\.sql$/.test(name)).sort();
const chunks = [];
for (const file of files) chunks.push(`-- ${file}\n${await readFile(path.join(root, "supabase/migrations", file), "utf8")}`);
const output = path.join(root, ".scratch/configurar-loja/schema-completo.sql");
await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, `-- Configuração inicial da Jana. Executar apenas em um projeto novo e vazio.\n-- Não repetir sobre um banco já configurado. Nenhum pedido é inserido.\nbegin;\n\n${chunks.join("\n\n")}\n\ncommit;\n`);
console.log(`Preparadas ${files.length} migrações em .scratch/configurar-loja/schema-completo.sql.`);
