// Replaces blocking window dialogs (prompt/confirm/alert) with in-app awaited versions (uiPrompt/uiConfirm/uiAlert).
// Usage: node tools/asyncify.mjs analyze|apply
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import * as acorn from '/opt/npm-tools/node_modules/acorn/dist/acorn.mjs';
import * as walk from '/opt/npm-tools/node_modules/acorn-walk/dist/walk.mjs';
const mode = process.argv[2] || 'analyze';
const files = [];
(function rec(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? rec(p) : p.endsWith('.js') && !p.includes('/data/') && files.push(p); } })('src');
const MAP = { prompt: 'uiPrompt', confirm: 'uiConfirm', alert: 'uiAlert' };
const report = { handler: 0, appMethod: 0, other: [] };
for (const file of files) {
  const src = readFileSync(file, 'utf8');
  let ast; try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true }); }
  catch (e) { console.log('PARSE FAIL', file, e.message); continue; }
  const edits = []; const asyncMark = new Map();
  walk.ancestor(ast, { CallExpression(node, _st, anc) {
    const c = node.callee; let name = null, calleeStart = c.start;
    if (c.type === 'Identifier' && MAP[c.name]) name = c.name;
    else if (c.type === 'MemberExpression' && c.object.name === 'window' && MAP[c.property.name]) name = c.property.name;
    if (!name) return;
    edits.push([calleeStart, node.callee.end, `await ${MAP[name]}`]);
    // nearest enclosing function
    let fn = null, parent = null;
    for (let i = anc.length - 2; i >= 0; i--) if (/Function/.test(anc[i].type)) { fn = anc[i]; parent = anc[i - 1]; break; }
    if (!fn) { console.log('TOP-LEVEL dialog', file, src.slice(node.start, node.start + 50)); return; }
    if (!fn.async) asyncMark.set(fn, parent);
    const key = parent?.type === 'Property' ? (parent.key.name || parent.key.value) : null;
    const isHandler = parent?.type === 'Property' && /^on[a-z]+$/.test(key || '');
    const isMethod = parent?.type === 'Property' && parent.method;
    if (isHandler) report.handler++; else if (isMethod) report.appMethod++;
    else report.other.push(`${file}:${src.slice(0, node.start).split('\n').length} in ${fn.id?.name || (parent?.type === 'VariableDeclarator' ? parent.id.name : parent?.type + ':' + key)}`);
  } });
  for (const [fn, par] of asyncMark) { const pos = (par?.type === 'Property' && par.method) ? par.start : fn.start; edits.push([pos, pos, 'async ']); }
  if (mode === 'apply' && edits.length) {
    // methods: `name(...) {` -> `async name(...) {` : insert before the property key, not before '(' params
    let out = src; 
    const fixed = edits.map(([a, b, t]) => [a, b, t]);
    fixed.sort((x, y) => y[0] - x[0] || y[1] - x[1]);
    for (const [a, b, t] of fixed) out = out.slice(0, a) + t + out.slice(b);
    writeFileSync(file, out);
  }
}
console.log(JSON.stringify({ handler: report.handler, appMethod: report.appMethod, otherCount: report.other.length }));
console.log(report.other.join('\n'));
