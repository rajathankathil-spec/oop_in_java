import type { RunResult } from './interp';
declare const __WORKER_SRC__: string;

let worker: Worker | null = null; let seq = 0;
const waiting = new Map<number, (r: RunResult) => void>();
function getWorker(): Worker {
  if (worker) return worker;
  const url = URL.createObjectURL(new Blob([__WORKER_SRC__], { type: 'text/javascript' }));
  worker = new Worker(url);
  worker.onmessage = (e) => { const f = waiting.get(e.data.id); if (f) { waiting.delete(e.data.id); f(e.data.result); } };
  return worker;
}
export function run(code: string, opts: { input?: string; args?: string[]; trace?: boolean } = {}): Promise<RunResult> {
  return new Promise((resolve) => {
    const id = ++seq;
    let w: Worker;
    try { w = getWorker(); } catch { resolve({ ok: false, out: [{ k: 'err', s: 'This browser blocked the Java runner (Web Workers are disabled).\n' }], exitCode: 1, ms: 0 }); return; }
    const timer = setTimeout(() => {
      if (!waiting.has(id)) return;
      waiting.delete(id); w.terminate(); worker = null;
      resolve({ ok: false, out: [{ k: 'err', s: '[Stopped: the program ran longer than 8 seconds]\n' }], exitCode: 1, ms: 8000, timeout: true });
    }, 8000);
    waiting.set(id, (r) => { clearTimeout(timer); resolve(r); });
    w.postMessage({ id, code, input: opts.input ?? '', args: opts.args ?? [], trace: !!opts.trace });
  });
}
export function splitArgs(s: string): string[] {
  const out: string[] = []; const re = /"([^"]*)"|(\S+)/g; let m;
  while ((m = re.exec(s))) out.push(m[1] ?? m[2]);
  return out;
}
