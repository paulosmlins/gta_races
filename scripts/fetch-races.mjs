// Manual refresh only (`npm run fetch`). Nothing else touches the live API:
// dev and build read the snapshot at data/races.json, which the Vite plugin
// inlines into the bundle. Run this by hand when the dataset needs updating.
import { mkdir, writeFile, access } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const API = "https://interceptor.cidadealta.gg/api/public/races";
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../data/races.json");

async function main() {
  await mkdir(dirname(OUT), { recursive: true });
  try {
    const res = await fetch(API, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) throw new Error("empty payload");
    await writeFile(OUT, JSON.stringify(data, null, 2));
    console.log(`[fetch-races] saved ${data.length} races -> data/races.json`);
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
