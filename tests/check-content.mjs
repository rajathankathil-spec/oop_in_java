import { build } from 'esbuild';
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
await build({ entryPoints: ['src/data/modules.ts'], bundle: true, platform: 'node', format: 'esm', outfile: '/tmp/modules.mjs', logLevel: 'error' });
await build({ entryPoints: ['src/java/interp.ts'], bundle: true, platform: 'node', format: 'esm', outfile: '/tmp/interp.mjs', logLevel: 'error' });
const { ALL_TOPICS } = await import('/tmp/modules.mjs?' + Date.now());
const { runJava } = await import('/tmp/interp.mjs?' + Date.now());
const extra = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : [];
const outputs = {}; let pass = 0, fail = 0;
const progs = [];
for (const t of ALL_TOPICS) for (const s of t.sections) for (const b of s.blocks) if (b.t === 'code' && b.runnable !== false) progs.push({ key: t.id + ':' + b.title, code: b.code, input: b.input || '', args: b.args || '' });
progs.push(...extra);
const clean = s => s.split('\n').filter(l => !l.startsWith('Picked up ')).join('\n');
for (const p of progs) {
  const dir = fs.mkdtempSync('/tmp/cc-'); fs.writeFileSync(path.join(dir, 'Main.java'), p.code);
  const args = p.args ? p.args.trim().split(/\s+/) : [];
  let jout = '', jerr = '', cerr = '';
  try { execFileSync('javac', ['-nowarn', '-d', dir, path.join(dir, 'Main.java')], { stdio: 'pipe' }); }
  catch (e) { cerr = e.stderr?.toString() ?? e.message; }
  if (!cerr) { try { jout = execFileSync('java', ['-cp', dir, 'Main', ...args], { input: p.input, stdio: 'pipe', timeout: 10000 }).toString(); } catch (e) { jout = e.stdout?.toString() ?? ''; jerr = clean(e.stderr?.toString() ?? ''); } }
  const r = runJava(p.code, { input: p.input, args });
  const ours = r.out.filter(s => s.k === 'out').map(s => s.s).join('');
  const oursErr = r.out.filter(s => s.k === 'err').map(s => s.s).join('');
  const norm = s => s.replace(/@[0-9a-f]+/g, '@H');
  let ok;
  if (cerr) { ok = false; console.log('JAVAC ERROR in', p.key, '\n', cerr); }
  else ok = !r.compileError && norm(ours) === norm(jout) && (jerr.split('\n')[0] === oursErr.split('\n')[0]);
  if (ok) pass++; else { fail++; if (!cerr) console.log('MISMATCH', p.key, '\n--- java\n' + jout + jerr + '\n--- ours\n' + (r.compileError || ours + oursErr)); }
  outputs[p.key] = { out: jout, err: jerr };
  fs.rmSync(dir, { recursive: true, force: true });
}
fs.writeFileSync('src/data/outputs.json', JSON.stringify(outputs, null, 0));
console.log(`${pass} ok, ${fail} problems, ${progs.length} programs`);
