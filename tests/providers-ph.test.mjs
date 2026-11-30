import assert from "node:assert/strict";
import test from "node:test";

import {
  xenditAuth,
  xenditBase,
  xenditCurrency,
  xenditInvoiceBody,
  xenditPaid,
  gcashDetalhes,
} from "../src/lib/checkout/providers-ph.ts";

test("Xendit uses basic auth and PHP by default", () => {
  assert.equal(xenditAuth("sk_test_123"), "Basic " + Buffer.from("sk_test_123:").toString("base64"));
  assert.equal(xenditCurrency({}), "PHP");
  assert.equal(xenditCurrency({ moeda: "USD" }), "USD");
  assert.equal(xenditBase, "https://api.xendit.co");
});

test("Xendit invoice carries token, amount and callback", () => {
  const b = xenditInvoiceBody({ token: "abc123", titulo: "Website", valorCentavos: 49900, moeda: "PHP", base: "https://site.test", callback: true, email: "a@b.com" });
  assert.equal(b.external_id, "abc123");
  assert.equal(b.amount, 499);
  assert.equal(b.currency, "PHP");
  assert.equal(b.callback_url, "https://site.test/api/webhooks/xendit");
  assert.deepEqual(b.customer, { email: "a@b.com" });
  assert.equal(xenditPaid("PAID"), true);
  assert.equal(xenditPaid("PENDING"), false);
});

test("GCash manual details are trimmed and safe to display", () => {
  assert.deepEqual(gcashDetalhes({ numero: " 09171234567 ", nome: " Juan ", qrUrl: " https://img.test/qr.png " }), {
    numero: "09171234567",
    nome: "Juan",
    qrUrl: "https://img.test/qr.png",
  });
  assert.deepEqual(gcashDetalhes({}), { numero: "", nome: "", qrUrl: "" });
});
