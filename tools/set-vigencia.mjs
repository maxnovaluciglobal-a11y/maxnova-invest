#!/usr/bin/env node
// Uso: node tools/set-vigencia.mjs AAAA-MM-DD               (términos, resúmenes y privacidad)
//      node tools/set-vigencia.mjs --privacidad AAAA-MM-DD  (solo privacidad)
// Escribe la fecha en tools/vigencia.json y en cada <span data-vigencia> (o
// <span data-vigencia-privacidad>) de los archivos publicados. Conserva la otra clave del JSON.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, JSON_PATH, SPAN, SPAN_PRIVACIDAD, spanEsperado, spanPrivacidadEsperado, esFechaValida, publicados } from "./vigencia.mjs";

const soloPrivacidad = process.argv[2] === "--privacidad";
const fecha = soloPrivacidad ? process.argv[3] : process.argv[2];
if (!esFechaValida(fecha)) {
  console.error("Uso: node tools/set-vigencia.mjs [--privacidad] AAAA-MM-DD (fecha real del push a main)");
  process.exit(1);
}
const json = JSON.parse(readFileSync(JSON_PATH, "utf8"));
if (soloPrivacidad) json.privacidad = fecha;
else { json.fecha = fecha; json.privacidad = fecha; }
writeFileSync(JSON_PATH, JSON.stringify(json, null, 2) + "\n");
let total = 0;
for (const rel of publicados()) {
  const t = readFileSync(join(ROOT, rel), "utf8");
  let n = 0;
  let out = t.replace(SPAN_PRIVACIDAD, () => { n++; return spanPrivacidadEsperado(fecha); });
  if (!soloPrivacidad) out = out.replace(SPAN, () => { n++; return spanEsperado(fecha); });
  if (n) { writeFileSync(join(ROOT, rel), out); total += n; console.log(`${rel}: ${n}`); }
}
console.log(`Fecha ${fecha}${soloPrivacidad ? " (privacidad)" : ""} escrita en ${total} lugares y en tools/vigencia.json.`);
