// Compiles every complete Java program found in the PYQ model answers with the real javac.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { execFileSync } from 'child_process';
const md = ['1', '2', '3'].map(n => fs.readFileSync(`src/data/pyq-answers-${n}.md`, 'utf8')).join('\n');
const parts = md.split(/^@@ (.+)$/m); const answers = [];
for (let i = 1; i < parts.length; i += 2) answers.push([parts[i], parts[i + 1]]);
let ok = 0, bad = 0, skipped = 0;
for (const [key, body] of answers) {
  const fences = [...body.matchAll(/```java\n([\s\S]*?)```/g)].map(m => m[1]);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ans-'));
  const used = new Set(); let n = 0;
  for (const code of fences) {
    if (!/^\s*(package |import |public |abstract |final |class |interface )/m.test(code) || !/(^|\n)\s*(public |abstract |final )*(class|interface) \w+/.test(code)) { skipped++; continue; }
    const pkg = (code.match(/^\s*package\s+([\w.]+);/m) || [])[1];
    const name = (code.match(/public\s+(?:class|interface)\s+(\w+)/) || code.match(/(?:class|interface)\s+(\w+)/))[1];
    let d = pkg ? path.join(dir, ...pkg.split('.')) : dir; fs.mkdirSync(d, { recursive: true });
    let f = path.join(d, name + '.java'); let k = 1; while (used.has(f)) f = path.join(d, name + (k++) + '.java'); used.add(f);
    fs.writeFileSync(f, code); n++;
  }
  if (!n) continue;
  const files = [...used];
  const RUN = { 'p7.5': 'Permute', 'p7.6': 'Duplicates', 'p8.1': 'SortDemo', 'p8.2': 'MatrixSum', 'p8.3': 'MatrixProduct', 'p9.3': 'Reverse', 'p9.4': 'Palindrome', 'p10.11': 'Main', 'p10.9': 'Main', 'p13.7': 'Main', 'p13': 'Main', 'p14': 'Main', 'p17': 'Dispatch', 'p21.10': 'Divide', 'p22': 'Main', 'p12.8': 'Main' };
  try { execFileSync('javac', ['-d', path.join(dir, 'out'), '-sourcepath', dir, ...files], { stdio: 'pipe' }); ok++; if (process.argv.includes('--run') && RUN[key]) console.log(key, JSON.stringify(execFileSync('java', ['-cp', path.join(dir, 'out'), RUN[key]], { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] })).replace(/\\n/g, ' | ')); }
  catch (e) { bad++; console.log('FAIL', key, '\n', String(e.stderr).split('\n').filter(l => !l.startsWith('Picked up')).slice(0, 8).join('\n')); }
}
console.log(`compiled ${ok} answers, ${bad} failed, ${skipped} fragments skipped`);
