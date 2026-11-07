import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCustomerPhone } from "../../src/lib/phone.ts";
import { officialProductId } from "../../src/lib/catalog-identities.ts";
import menu from "../../src/lib/official-menu.json" with { type: "json" };

test("telefone de contato aceita celular e fixo brasileiros com DDD", () => {
  assert.equal(normalizeCustomerPhone("(44) 99930-2941"), "+5544999302941");
  assert.equal(normalizeCustomerPhone("+55 44 99930-2941"), "+5544999302941");
  assert.equal(normalizeCustomerPhone("(11) 3333-4444"), "+551133334444");
});

test("telefone não aceita texto, número incompleto ou código de outro país", () => {
  for (const value of ["", "99930-2941", "+1 212 555 0100", "(00) 99999-9999", "<script>11999999999</script>", "5511999999999;drop table orders"]) {
    assert.equal(normalizeCustomerPhone(value), null, value);
  }
});

test("importação mantém IDs estáveis e unidades do cardápio oficial", () => {
  assert.equal(menu.length, 48);
  assert.equal(new Set(menu.map((cake) => cake.product_id)).size, menu.length);
  assert.equal(menu.filter((cake) => cake.unit === "kg").length, 14);
  for (const cake of menu) {
    assert.equal(officialProductId(cake.id), cake.product_id);
    assert.match(cake.product_id, /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-8[a-f0-9]{3}-[a-f0-9]{12}$/);
    assert.ok(Number.isInteger(cake.price_cents) && cake.price_cents > 0);
  }
});

test("conversão da sacola não aceita identificadores fora do catálogo local", () => {
  for (const id of ["official-0", "official--1", "__proto__", "official-1/../../", "official-1234567890123"]) assert.equal(officialProductId(id), null);
});
