import { runJava } from './interp';
self.onmessage = (e: MessageEvent) => {
  const { id, code, input, args, trace } = e.data;
  try {
    const r = runJava(code, { input, args, trace, timeLimit: 6000, maxSteps: 700 });
    (self as any).postMessage({ id, result: r });
  } catch (err: any) {
    (self as any).postMessage({ id, result: { ok: false, out: [{ k: 'err', s: 'Internal runner error: ' + (err?.message || err) + '\n' }], exitCode: 1, ms: 0 } });
  }
};
