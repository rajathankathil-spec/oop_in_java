import React, { useEffect, useMemo, useState } from 'react';
import { run } from '../java/runner';
import type { TraceStep } from '../java/interp';
import MemoryView from './Memory';
import { CodeView } from './CodeBlock';
import { useStepper, StepControls } from './Stepper';
import { Terminal, Info } from './Icon';

const KIND: Record<string, { label: string; cls: string }> = {
  call: { label: 'call', cls: 'bg-accent-soft text-accent' }, return: { label: 'return', cls: 'bg-good-soft text-good' }, new: { label: 'new object', cls: 'bg-violet-soft text-violet' },
  throw: { label: 'exception', cls: 'bg-bad-soft text-bad' }, catch: { label: 'caught', cls: 'bg-good-soft text-good' }, finally: { label: 'finally', cls: 'bg-warn-soft text-warn' },
  dispatch: { label: 'dynamic dispatch', cls: 'bg-violet-soft text-violet' }, end: { label: 'done', cls: 'bg-good-soft text-good' },
};

export default function TraceViewer({ code, input = '', args = [], captions }: { code: string; input?: string; args?: string[]; captions?: Record<number, string> }) {
  const [trace, setTrace] = useState<TraceStep[] | null>(null);
  const [out, setOut] = useState('');
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    let live = true; setTrace(null); setErr(null);
    run(code, { input, args, trace: true }).then(r => {
      if (!live) return;
      if (r.compileError) { setErr(r.compileError); return; }
      setOut(r.out.map(s => s.s).join(''));
      setTrace(r.trace || []);
    });
    return () => { live = false; };
  }, [code, input, args.join(' ')]);
  const s = useStepper(trace ? trace.length : 1, 1200);
  const step = trace?.[s.i];
  const prevStep = trace?.[s.i - 1];
  const changed = useMemo(() => {
    const set = new Set<string>();
    if (!step || !prevStep) return set;
    const key = (f: any) => f.name;
    for (const f of step.frames) {
      const pf = prevStep.frames.find((x: any) => key(x) === key(f));
      for (const v of f.vars) { const pv = pf?.vars.find((x: any) => x.n === v.n); if (!pv || JSON.stringify(pv.v) !== JSON.stringify(v.v)) set.add(f.name + '|' + v.n); }
    }
    return set;
  }, [step, prevStep]);

  if (err) return <pre className="console-out text-bad p-4 card">{err}</pre>;
  if (!trace) return <div className="card-soft p-6 text-sm text-muted">Running the program…</div>;
  if (!trace.length) return <div className="card-soft p-6 text-sm text-muted">Nothing to trace</div>;
  const outSoFar = out.slice(0, step!.out);
  const note = step!.note || captions?.[step!.line] || (step!.line ? `Line ${step!.line} is about to run.` : '');
  const kind = step!.kind && KIND[step!.kind];
  const truncated = trace.length >= 700;

  return (
    <div data-stepper tabIndex={0} className="card p-3 sm:p-4 outline-none">
      <StepControls s={s} />
      <div className="mt-3 rounded-xl border border-line bg-surface px-3 py-2 text-sm flex items-start gap-2 min-h-[2.75rem]" aria-live="polite">
        <Info size={16} className="text-accent mt-0.5 shrink-0" />
        <div className="min-w-0">{kind && <span className={`chip mr-2 ${kind.cls}`}>{kind.label}</span>}<span className="text-fg">{note}</span></div>
      </div>
      <div className="grid gap-4 mt-3 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="code-surface overflow-hidden self-start"><div className="bg-code-bg"><CodeView code={code} active={step!.line} maxH={460} /></div></div>
        <MemoryView frames={step!.frames} heap={step!.heap} changed={changed} />
      </div>
      <div className="mt-4">
        <div className="label mb-1.5 flex items-center gap-1.5"><Terminal size={13} />Console</div>
        <pre className="console-out code-surface bg-code-bg px-3 py-2 min-h-[2.6rem] max-h-40 overflow-auto text-fg">{outSoFar || <span className="text-subtle">(no output yet)</span>}</pre>
      </div>
      {truncated && <p className="text-xs text-subtle mt-2">Showing the first 700 steps</p>}
      <p className="text-xs text-subtle mt-2">Tip: click here and use ← → to step, Space to play.</p>
    </div>
  );
}
