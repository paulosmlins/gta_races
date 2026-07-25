import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { resolve } from "node:path";

const DATA = resolve(__dirname, "data/races.json");

// Rotating key used to mask the compressed payload. Not encryption — it only
// keeps the data from being greppable/readable in the shipped bundle.
const KEY = Uint8Array.from([0x5a, 0x1c, 0xe3, 0x77, 0xb4, 0x29, 0x8d, 0xf1]);

/**
 * Inline data/races.json into the bundle as a masked blob.
 *
 * The dataset never becomes a separate asset, so it never shows up as a
 * network request and there is no readable JSON in the output. The payload is
 * minified -> gzipped -> XOR-masked -> base64, and unpacked at runtime.
 */
function inlineRaces(): Plugin {
  const id = "virtual:races-blob";
  const resolved = "\0" + id;

  return {
    name: "inline-races",
    resolveId: (source) => (source === id ? resolved : null),
    load(source) {
      if (source !== resolved) return null;
      this.addWatchFile(DATA);

      const json = JSON.stringify(JSON.parse(readFileSync(DATA, "utf8")));
      const packed = gzipSync(Buffer.from(json, "utf8"), { level: 9 });
      for (let i = 0; i < packed.length; i++) packed[i] ^= KEY[i % KEY.length];

      return [
        `export const BLOB = "${packed.toString("base64")}";`,
        `export const MASK = ${JSON.stringify([...KEY])};`,
      ].join("\n");
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), inlineRaces()],
});
