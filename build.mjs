// Production build: bundles React + TypeScript with esbuild and compiles Tailwind v4.
// Usage: node build.mjs        (writes dist/); add --dev for an unminified build
import { build } from 'esbuild';
import { compile } from 'tailwindcss';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const dev = process.argv.includes('--dev');
// Output goes straight to dist/. All asset URLs in index.html and src/ are relative, so the same build
// works standalone at / and behind saclearn's /courses/oop/ reverse proxy (no <base> tag, no redirects).
const out = 'dist';
fs.rmSync('dist', { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });

// 1. the Java runner runs in a Web Worker; bundle it to a string
const w = await build({ entryPoints: ['src/java/worker.ts'], bundle: true, format: 'iife', minify: !dev, write: false, target: 'es2020', logLevel: 'error' });
const workerSrc = w.outputFiles[0].text;

// 2. the app
await build({
  entryPoints: ['src/main.tsx'], bundle: true, format: 'iife', minify: !dev, outfile: path.join(out, 'app.js'), target: 'es2020', jsx: 'automatic',
  loader: { '.json': 'json', '.md': 'text' }, define: { __WORKER_SRC__: JSON.stringify(workerSrc), 'process.env.NODE_ENV': dev ? '"development"' : '"production"' }, logLevel: 'warning', legalComments: 'none',
});

// 3. Tailwind: collect class candidates from the source and compile
const twBase = path.dirname(require.resolve('tailwindcss/package.json'));
const css = fs.readFileSync('src/styles.css', 'utf8');
const compiler = await compile(css, {
  base: process.cwd(),
  loadStylesheet: async (id, base) => {
    const p = id === 'tailwindcss' ? path.join(twBase, 'index.css') : id.startsWith('tailwindcss/') ? path.join(twBase, id.slice(12)) : path.resolve(base, id);
    return { content: fs.readFileSync(p, 'utf8'), base: path.dirname(p), path: p };
  },
});
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.(tsx?|html)$/.test(e.name) ? [path.join(d, e.name)] : []);
const cands = new Set();
for (const f of [...walk('src'), 'index.html']) for (const m of fs.readFileSync(f, 'utf8').matchAll(/[^\s"'`{}<>]+/g)) { let t = m[0].replace(/[,;]+$/, ''); if (t.length < 120) cands.add(t); }
fs.writeFileSync(path.join(out, 'app.css'), compiler.build([...cands]));

// 4. static files
fs.copyFileSync('index.html', path.join(out, 'index.html'));
for (const f of fs.readdirSync('public')) fs.copyFileSync(path.join('public', f), path.join(out, f));
const kb = f => (fs.statSync(path.join(out, f)).size / 1024).toFixed(0) + ' KB';
console.log(`built ${out}/: app.js ${kb('app.js')}, app.css ${kb('app.css')}`);
