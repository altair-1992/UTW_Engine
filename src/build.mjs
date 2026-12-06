// Bundles src/ into one self-contained HTML file. No dependencies.
// Usage: node build.mjs [outfile]   (default: dist/Universal_World_Engine.html)
// A line like  //@include data/presets.js  (also  /*@include x*/  or  <!--@include x-->)
// is replaced by that file's contents; includes may nest. Plain concatenation,
// so every file shares one scope exactly as the old single file did.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, 'src');
const MARK = /^\s*(?:\/\/|\/\*|<!--)\s*@include\s+(\S+?)\s*(?:\*\/|-->)?\s*$/;

function expand(file, stack = []) {
  if (stack.includes(file)) throw new Error('Include cycle: ' + [...stack, file].join(' -> '));
  const text = readFileSync(file, 'utf8');
  return text.split('\n').map(line => {
    const m = line.match(MARK);
    if (!m) return line;
    const inc = resolve(dirname(file), m[1]);
    return expand(inc, [...stack, file]).replace(/\n$/, '');
  }).join('\n');
}

const out = resolve(root, process.argv[2] || 'dist/Universal_World_Engine.html');
mkdirSync(dirname(out), { recursive: true });
const html = expand(join(src, 'index.html'));
writeFileSync(out, html);
console.log(`Built ${out} (${(html.length / 1024).toFixed(0)} KB)`);
