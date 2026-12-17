// Membungkus public/*.html menjadi modul JS agar Worker tidak butuh upload aset terpisah.
// Backtick dan "${" diganti penanda lalu dipulihkan saat dijalankan, supaya aman di String.raw.
import { readFileSync, writeFileSync } from "node:fs";
const read = (f) => readFileSync(new URL(`../public/${f}`, import.meta.url), "utf8");
const wrap = (s) => "String.raw`" + s.replaceAll("`", "§B§").replaceAll("${", "§D§") + "`";
const out = `// Dibuat otomatis oleh scripts/build-page.mjs. Jangan diedit langsung.
const fix = (s) => s.replaceAll("§B§", "\`").replaceAll("§D§", "\${");
export const INDEX = fix(${wrap(read("index.html"))});
export const LOGIN = fix(${wrap(read("login.html"))});
`;
writeFileSync(new URL("../src/page.js", import.meta.url), out);
