// usage: node tests/run.mjs <dir-or-files...>  — compares interpreter vs real java
import { build } from 'esbuild';
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
await build({ entryPoints: ['src/java/interp.ts'], bundle: true, platform: 'node', format: 'esm', outfile: '/tmp/interp.mjs', logLevel: 'error' });
const { runJava } = await import('/tmp/interp.mjs?' + Date.now());
let files = process.argv.slice(2).flatMap(p => fs.statSync(p).isDirectory() ? fs.readdirSync(p).filter(f => f.endsWith('.java')).map(f => path.join(p, f)) : [p]);
let pass = 0, fail = 0;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const inF = f.replace(/\.java$/, '.in'); const input = fs.existsSync(inF) ? fs.readFileSync(inF, 'utf8') : '';
  const argsF = f.replace(/\.java$/, '.args'); const args = fs.existsSync(argsF) ? fs.readFileSync(argsF, 'utf8').trim().split(/\s+/) : [];
  // real java
  const dir = fs.mkdtempSync('/tmp/jt-'); fs.writeFileSync(path.join(dir, 'Main.java'), src);
  let expected = '', expErr = false;
  try { execFileSync('javac', ['-nowarn', '-d', dir, path.join(dir, 'Main.java')], { stdio: 'pipe' }); } catch (e) { expErr = true; expected = 'COMPILE ERROR: ' + ((e.stderr?.toString() ?? e.message).split('\n')[0].replace(/^.*Main\.java:/, '')); }
  let expStdout = '', expStderr = '';
  if (!expErr) {
    const mainClass = (src.match(/public\s+class\s+(\w+)/) || src.match(/class\s+(\w+)[^{]*\{[^]*?static\s+void\s+main/) || [, 'Main'])[1];
    try { expStdout = execFileSync('java', ['-cp', dir, mainClass, ...args], { input, stdio: 'pipe', timeout: 10000 }).toString(); }
    catch (e) { expStdout = e.stdout?.toString() ?? ''; expStderr = e.stderr?.toString() ?? ''; }
  }
  const r = runJava(src, { input, args });
  let got;
  if (r.compileError) got = 'COMPILE ERROR: ' + r.compileError.split('\n')[0].replace(/^.*Main\.java:/, '');
  else got = r.out.filter(s => s.k === 'out').map(s => s.s).join('');
  const exp = expErr ? expected : expStdout;
  const norm = s => s.replace(/@[0-9a-f]+/g, '@H').replace(/\r/g, '');
  const ok = expErr ? !!r.compileError : norm(got) === norm(exp);
  const errNote = !expErr && expStderr ? ' [java stderr: ' + expStderr.split('\n')[0] + '] [ours: ' + r.out.filter(s => s.k === 'err').map(s => s.s).join('').split('\n')[0] + ']' : '';
  if (ok) { pass++; if (process.env.V) console.log('PASS', f, errNote); }
  else { fail++; console.log('FAIL', f, errNote, '\n--- expected\n' + exp.slice(0, 900) + '\n--- got\n' + got.slice(0, 900) + (r.compileError ? '' : '\n--- our stderr\n' + r.out.filter(s => s.k === 'err').map(s => s.s).join('').slice(0, 400))); }
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log(`${pass} passed, ${fail} failed`);
