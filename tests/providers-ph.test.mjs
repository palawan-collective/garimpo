import assert from "node:assert/strict";
import test from "node:test";

import { GCASH_QR_URL, gcashDetalhes } from "../src/lib/checkout/providers-ph.ts";

test("GCash manual details are trimmed and safe to display", () => {
  assert.deepEqual(gcashDetalhes({ numero: " 09171234567 ", nome: " Juan ", qrUrl: " https://img.test/qr.png " }), {
    numero: "09171234567",
    nome: "Juan",
    qrUrl: "https://img.test/qr.png",
  });
  assert.deepEqual(gcashDetalhes({}), { numero: "", nome: "", qrUrl: "" });
});

test("default QR URL points at the hosted image", () => {
  assert.match(GCASH_QR_URL, /^https:\/\/raw\.githubusercontent\.com\/palawan-collective\/garimpo\/main\/public\/gcash-qr\.jpeg$/);
});
