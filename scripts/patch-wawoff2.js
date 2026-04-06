/**
 * Patch wawoff2 binding files for browser compatibility.
 *
 * The Emscripten-generated compress_binding.js / decompress_binding.js only
 * assign `module.exports = Module` inside the `ENVIRONMENT_IS_NODE` block.
 * When Vite pre-bundles these CJS modules for the browser, the Module object
 * is never exported and the CJS wrapper returns an empty `{}`.
 *
 * This script:
 *   1. Appends an unconditional `module.exports = Module` so the CJS
 *      interop layer can capture the real Emscripten Module.
 *   2. Deletes the Vite dep pre-bundle cache so the dev server re-processes
 *      the patched files on next startup.
 */
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MARKER = '/* wawoff2-browser-patch */';

const bindings = [
  resolve(__dirname, '..', 'node_modules', 'wawoff2', 'build', 'compress_binding.js'),
  resolve(__dirname, '..', 'node_modules', 'wawoff2', 'build', 'decompress_binding.js'),
];

let patched = false;
for (const filePath of bindings) {
  if (!existsSync(filePath)) {
    console.warn(`[patch-wawoff2] File not found, skipping: ${filePath}`);
    continue;
  }

  const contents = readFileSync(filePath, 'utf8');

  if (contents.includes(MARKER)) {
    console.log(`[patch-wawoff2] Already patched: ${filePath}`);
    continue;
  }

  const patchedContent = contents + `\n${MARKER}\nif(typeof module!=="undefined")module.exports=Module;\n`;
  writeFileSync(filePath, patchedContent);
  console.log(`[patch-wawoff2] Patched: ${filePath}`);
  patched = true;
}

// Clear Vite's dep pre-bundle cache so it re-processes patched files
if (patched) {
  const viteCacheDir = resolve(__dirname, '..', 'node_modules', '.vite', 'deps');
  if (existsSync(viteCacheDir)) {
    rmSync(viteCacheDir, { recursive: true, force: true });
    console.log('[patch-wawoff2] Cleared Vite dep cache:', viteCacheDir);
  }
}
