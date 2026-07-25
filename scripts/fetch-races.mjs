// Build-time: pull the live races API and write a backup snapshot to
// public/races.json. Runs automatically before `dev` and `build`. If the API
// is unreachable and a backup already exists, keep the existing backup.
import { mkdir, writeFile, access } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const API = "https://interceptor.cidadealta.gg/api/public/races";
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../public/races.json");

async function main() {
  await mkdir(dirname(OUT), { recursive: true });
  try {
    const res = await fetch(API, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) throw new Error("empty payload");
    await writeFile(OUT, JSON.stringify(data, null, 2));
    console.log(`[fetch-races] saved ${data.length} races -> public/races.json`);
  } catch (err) {
    try {
      await access(OUT);
      console.warn(`[fetch-races] API failed (${err.message}); keeping existing backup`);
    } catch {
      console.error(`[fetch-races] API failed and no backup exists: ${err.message}`);
      await writeFile(OUT, "[]");
    }
  }
}

main();
