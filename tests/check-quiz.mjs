import { build } from 'esbuild';
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
await build({ entryPoints: ['src/data/practice.ts'], bundle: true, platform: 'node', format: 'esm', outfile: '/tmp/practice.mjs', logLevel: 'error' });
await build({ entryPoints: ['src/data/traces.ts'], bundle: true, platform: 'node', format: 'esm', outfile: '/tmp/traces.mjs', logLevel: 'error' });
const { QUIZ, FLASHCARDS } = await import('/tmp/practice.mjs?' + Date.now());
const { TRACES } = await import('/tmp/traces.mjs?' + Date.now());
const { runJava } = await import('/tmp/interp.mjs');
let bad = 0;
for (const q of QUIZ) {
  if (q.answer >= q.options.length) { console.log('BAD INDEX', q.id); bad++; }
  if (q.kind !== 'output') continue;
  const dir = fs.mkdtempSync('/tmp/qq-'); fs.writeFileSync(path.join(dir, 'Main.java'), q.code);
  execFileSync('javac', ['-d', dir, path.join(dir, 'Main.java')], { stdio: 'pipe' });
  const out = execFileSync('java', ['-cp', dir, 'Main'], { stdio: 'pipe' }).toString().trim();
  const ours = runJava(q.code).out.filter(s => s.k === 'out').map(s => s.s).join('').trim();
  const opt = q.options[q.answer].trim();
  const norm = s => s.replace(/\s+/g, ' ');
  if (norm(out) !== norm(opt) || norm(ours) !== norm(out)) { bad++; console.log('QUIZ', q.id, JSON.stringify(out), 'option:', JSON.stringify(opt), 'ours:', JSON.stringify(ours)); }
  fs.rmSync(dir, { recursive: true });
}
for (const t of TRACES) {
  const dir = fs.mkdtempSync('/tmp/tt-'); fs.writeFileSync(path.join(dir, 'Main.java'), t.code);
  try { execFileSync('javac', ['-d', dir, path.join(dir, 'Main.java')], { stdio: 'pipe' }); } catch (e) { console.log('TRACE javac', t.id, e.stderr.toString()); bad++; continue; }
  const out = execFileSync('java', ['-cp', dir, 'Main'], { stdio: 'pipe' }).toString();
  const r = runJava(t.code, { trace: true });
  const ours = r.out.filter(s => s.k === 'out').map(s => s.s).join('');
  if (ours !== out) { bad++; console.log('TRACE', t.id, out, ours); }
  console.log(t.id, 'steps', r.trace.length);
  fs.rmSync(dir, { recursive: true });
}
console.log('quiz', QUIZ.length, 'flash', FLASHCARDS.length, 'bad', bad);
