import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

let db: PGlite;
let date: string;
const productId = randomUUID();
const hash = () => createHash("sha256").update(randomUUID()).digest("hex");
const items = JSON.stringify([{ product_id: productId, quantity: 2 }]);

before(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users(id uuid primary key,phone text,phone_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema auth to anon,authenticated,service_role;
    create schema storage;
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit integer,allowed_mime_types text[]);
    create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);
  `);
  const root = new URL("../../supabase/migrations/", import.meta.url);
  for (const file of (await readdir(root)).filter((name) => name.endsWith(".sql")).sort()) await db.exec(await readFile(new URL(file, root), "utf8"));
  await db.query("insert into public.products(id,name,description,price_cents,selling_unit) values($1,'Gelado de teste','Fixture em memória',9800,'kg')", [productId]);
  const result = await db.query<{ day: string }>("select to_char(min(day),'YYYY-MM-DD') as day from generate_series(((current_timestamp at time zone 'America/Sao_Paulo')::date+2)::timestamp,((current_timestamp at time zone 'America/Sao_Paulo')::date+8)::timestamp,interval '1 day') day where extract(dow from day) <> 1");
  date = result.rows[0].day;
});

after(async () => { await db?.close(); });

async function asRole<T>(role: "anon" | "authenticated" | "service_role", action: () => Promise<T>) {
  await db.exec(`set role ${role}`);
  try { return await action(); } finally { await db.exec("reset role"); }
}

async function submit(request = randomUUID(), access = hash(), phone = "+5511999999999", day = date, selection = items) {
  return asRole("service_role", async () => {
    const result = await db.query<{ id: string }>("select public.create_guest_order($1,$2,$3,$4,'delivery','Endereço de teste em memória',$5) as id", [request, access, phone, selection, day]);
    return result.rows[0].id;
  });
}

test("visitante envia pedido transacional em análise sem conta ou cobrança", async () => {
  const access = hash();
  const id = await submit(randomUUID(), access);
  const result = await db.query<{ user_id: null; guest_access_hash: string; status: string; estimated_total_cents: number; customer_phone: string }>("select * from public.orders where id=$1", [id]);
  assert.equal(result.rows[0].user_id, null);
  assert.equal(result.rows[0].guest_access_hash, access);
  assert.equal(result.rows[0].customer_phone, "+5511999999999");
  assert.equal(result.rows[0].status, "analysis");
  assert.equal(result.rows[0].estimated_total_cents, 21100);
  assert.equal((await db.query("select * from public.payments where order_id=$1", [id])).rows.length, 0);
});

test("browser anônimo não chama a função de servidor nem lê pedidos", async () => {
  await assert.rejects(asRole("anon", () => db.query("select public.create_guest_order($1,$2,$3,$4,'pickup',null,$5)", [randomUUID(), hash(), "+5511999999999", items, date])), /permission denied/i);
  await assert.rejects(asRole("anon", () => db.query("select * from public.orders")), /permission denied/i);
  const result = await asRole("authenticated", () => db.query("select * from public.orders"));
  assert.equal(result.rows.length, 0);
});

test("repetir a solicitação não duplica e outra identificação não a recupera", async () => {
  const request = randomUUID(), access = hash();
  const id = await submit(request, access);
  assert.equal(await submit(request, access), id);
  await assert.rejects(submit(request, hash()), /Solicitação inválida/);
  assert.equal((await db.query("select id from public.orders where request_id=$1", [request])).rows.length, 1);
});

test("rejeita telefone, data e itens inválidos antes de gravar", async () => {
  await assert.rejects(submit(randomUUID(), hash(), "11999999999"), /telefone válido/);
  await assert.rejects(submit(randomUUID(), hash(), "+5511999999999", "2000-01-01"), /Data indisponível/);
  await assert.rejects(submit(randomUUID(), hash(), "+5511999999999", date, "[]"), /Selecione produtos/);
  await assert.rejects(submit(randomUUID(), hash(), "+5511999999999", date, JSON.stringify([{ product_id: randomUUID(), quantity: 1 }])), /Produto indisponível/);
});

test("a unidade por kg permanece no histórico quando o catálogo muda", async () => {
  const id = await submit();
  await db.query("update public.products set selling_unit='un' where id=$1", [productId]);
  const result = await db.query<{ selling_unit: string }>("select selling_unit from public.order_items where order_id=$1", [id]);
  assert.equal(result.rows[0].selling_unit, "kg");
  await db.query("update public.products set selling_unit='kg' where id=$1", [productId]);
});

test("pedido sem conta exige identificação privada mesmo em escrita administrativa", async () => {
  await assert.rejects(db.query("insert into public.orders(user_id,request_id,customer_phone,fulfillment,desired_date,subtotal_cents,delivery_fee_cents,estimated_total_cents) values(null,$1,'+5511999999999','pickup',$2,9800,0,9800)", [randomUUID(), date]), /order_has_private_owner/);
});

test("a administradora vê pedidos sem conta e outro cliente não os vê", async () => {
  const adminId = randomUUID();
  await db.query("insert into auth.users(id) values($1)", [adminId]);
  await db.query("insert into public.admin_users(user_id) values($1)", [adminId]);
  const id = await submit();
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [adminId]);
  const visible = await asRole("authenticated", () => db.query("select id from public.orders where id=$1", [id]));
  assert.equal(visible.rows.length, 1);
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [randomUUID()]);
  const hidden = await asRole("authenticated", () => db.query("select id from public.orders where id=$1", [id]));
  assert.equal(hidden.rows.length, 0);
  await db.exec("select set_config('request.jwt.claim.sub','',false)");
});
